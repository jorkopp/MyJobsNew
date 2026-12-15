#!/bin/bash
# Checks the budget, builds everything and deploys it to AWS.
set -euo pipefail
cd "$(dirname "$0")/.."

export AWS_REGION="${AWS_REGION:-us-east-1}"
export AWS_DEFAULT_REGION="$AWS_REGION"
ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
BUCKET="myjobs-deploy-$ACCOUNT-$AWS_REGION"

echo ">> budget check"
BUDGETS=$(aws budgets describe-budgets --account-id "$ACCOUNT" \
  --query "Budgets[].[BudgetName,BudgetLimit.Amount,CalculatedSpend.ActualSpend.Amount]" --output text)
if [ -z "$BUDGETS" ] || [ "$BUDGETS" = "None" ]; then
  echo "No AWS budget found, not deploying."
  exit 1
fi
echo "$BUDGETS"

./aws/build.sh
node aws/params.js
trap 'rm -f build/params.json' EXIT

aws s3 mb "s3://$BUCKET" 2>/dev/null || aws s3api head-bucket --bucket "$BUCKET"
aws cloudformation package --template-file aws/template.yml --s3-bucket "$BUCKET" \
  --output-template-file build/template.yml > /dev/null

echo ">> deploying, RDS takes about 10 minutes the first time"
aws cloudformation deploy --stack-name myjobs --template-file build/template.yml \
  --capabilities CAPABILITY_IAM --no-fail-on-empty-changeset \
  --parameter-overrides file://build/params.json

echo ">> database tables"
for ACTION in setup setupAccounts; do
  aws lambda invoke --function-name myjobs-db --payload "{\"action\":\"$ACTION\"}" \
    --cli-binary-format raw-in-base64-out build/setup.json --query FunctionError --output text
  grep -q '"ok":true' build/setup.json || { cat build/setup.json; exit 1; }
done

aws cloudformation describe-stacks --stack-name myjobs --query "Stacks[0].Outputs" --output table
