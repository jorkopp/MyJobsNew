# Short commands for running and deploying the project. Type "make" to see them.
.PHONY: help install server client deploy load experiment analyze down

help:
	@echo "make install     Install packages"
	@echo "make server      Run the API locally (needs the AWS stack)"
	@echo "make client      Run the site locally"
	@echo "make deploy      Check the budget, build and deploy to AWS"
	@echo "make load        Load job posts, or refresh them"
	@echo "make experiment  Run the latency experiment"
	@echo "make analyze     Make the experiment tables and plots"
	@echo "make down        Delete everything in AWS"

install:
	cd server && npm install
	cd client/client && npm install

server:
	cd server && npm run dev

client:
	cd client/client && npm run dev

deploy:
	./aws/deploy.sh

load:
	node experiment/loadJobs.js

experiment:
	API_URL=$$(aws cloudformation describe-stacks --stack-name myjobs --query "Stacks[0].Outputs[?OutputKey=='Url'].OutputValue" --output text) \
		node experiment/run.js

analyze:
	python3 -m venv experiment/.venv
	experiment/.venv/bin/pip install -q -r experiment/requirements.txt
	experiment/.venv/bin/python experiment/analyze.py

down:
	./aws/teardown.sh
