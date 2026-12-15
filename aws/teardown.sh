#!/bin/bash
# Deletes everything from AWS.
set -euo pipefail

export AWS_REGION="${AWS_REGION:-us-east-1}"
export AWS_DEFAULT_REGION="$AWS_REGION"
ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
BUCKET="myjobs-deploy-$ACCOUNT-$AWS_REGION"

read -r -p "Delete the myjobs stack, its database and $BUCKET? (yes/no) " ANSWER
[ "$ANSWER" = "yes" ] || exit 1

aws cloudformation delete-stack --stack-name myjobs
echo ">> waiting, the VPC Lambda can take 20+ minutes to go away"
aws cloudformation wait stack-delete-complete --stack-name myjobs
aws s3 rb "s3://$BUCKET" --force
for CERT in $(aws acm list-certificates --query "CertificateSummaryList[?DomainName=='myjobs.live'].CertificateArn" --output text); do
  aws acm delete-certificate --certificate-arn "$CERT"
done

echo ">> anything left over (these should all be empty):"
aws rds describe-db-instances --query "DBInstances[?DBName=='myjobs'].DBInstanceIdentifier" --output text
aws lambda list-functions --query "Functions[?starts_with(FunctionName,'myjobs')].FunctionName" --output text
aws logs describe-log-groups --log-group-name-prefix /aws/lambda/myjobs --query "logGroups[].logGroupName" --output text
