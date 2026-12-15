# MyJobs

Track job applications, search remote jobs, and upload a resume to see which posts fit it best and which skills you are missing.

![architecture](docs/diagrams/MyJobs-AWS.png)

## How resume matching works

1. `POST /api/resume` reads the text out of a PDF, Word or .txt file and saves it to your profile.
2. `POST /api/resume/match` sends the text to Amazon Bedrock (Titan Text Embeddings V2), which returns a 1024-number vector.
3. The db Lambda finds the job posts with the closest vectors in Postgres (pgvector, cosine distance).
4. The skills in your resume are compared with the skills in each post, using the list in `server/data/skills.js`.
5. `server/services/scoreService.js` turns the result into a percentage, using your location, relocation and industry preferences.

Only skills on that list are recognized.

## Folders

| Folder | What's in it |
|---|---|
| `client/client` | React app |
| `server` | Express API, runs locally or as a Lambda (`lambda.js`) |
| `aws` | CloudFormation template, db Lambda, deploy and teardown scripts |
| `experiment` | Job post loader, latency experiment, analysis |
| `docs` | Diagrams and report. |

## Run locally

Needs Node 22+, the AWS CLI (signed in) and the AWS stack deployed, because accounts, jobs and matching all use the database there. Copy `server/.env.example` to `server/.env` and `client/client/.env.example` to `client/client/.env` and fill them in.

```bash
make install
make server   # in one terminal
make client   # in another
```

## Deploy to AWS

You need the AWS CLI (signed in) and an AWS budget.

```bash
make deploy   # prints your budget, then builds and deploys (about 15 min)
make load     # loads 20,000 sample posts and about 5,100 real ones
```

The site address is printed at the end of the deploy. Google sign-in only works after you add that domain to the authorized domains in Firebase. Email sign-in works right away.

### Custom domain (optional)

Request a certificate for the domain in ACM (us-east-1) and add its validation records to your DNS. Then set `DOMAINS` and `CERTIFICATE_ARN` in `server/.env`, run `make deploy` again, and point the domain at the `CloudFrontDomain` it prints.

## Run the experiment

```bash
API_RATE_LIMIT=5000 make deploy
make experiment
make analyze
make deploy   # puts the normal rate limit back
```

Results are saved in `experiment/results`.

## Tear down

```bash
make down
```

This deletes the database, including all user accounts, and everything else in the stack.

## Cost

RDS is the only part that charges while idle: about $0.02 an hour including storage, or about $14 a month if it's forgotten. Embedding all 20,000 posts costs a few cents. There is no NAT gateway, OpenSearch or SageMaker endpoint.

## Job data

Real posts come from [Himalayas](https://himalayas.app), [Arbeitnow](https://www.arbeitnow.com), [Jobicy](https://jobicy.com), [Remote OK](https://remoteok.com) and [Remotive](https://remotive.com). They all ask for a visible credit and a link to the original post, so keep those in the app. Run `make load` again to refresh them; posts that are no longer listed get removed.

Every post has a work type (remote, hybrid or in person). Four of the sites only list remote jobs. Arbeitnow has the rest, mostly in Europe, and its work types are guessed from the wording of the post.

`experiment/sampleJobs.js` generates 20,000 more for the experiment. The app never shows those.
