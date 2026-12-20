#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
export AWS_DEFAULT_REGION=us-east-1 AWS_PAGER=""
ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
STACK=aui-common-evaluation
BUCKET="aui-common-evaluation-artifact-${ACCOUNT}-us-east-1"
ZIP=aui-common-lambda.zip
if [[ ! -s "$ZIP" ]]; then echo "Missing $ZIP; run bash aws/build.sh and copy dist/aui-common-lambda.zip to aws/"; exit 1; fi
aws cloudformation validate-template --template-body file://template.yaml >/dev/null
# Only create a dedicated AUI Common bucket. Do not modify other projects.
if ! aws s3api head-bucket --bucket "$BUCKET" >/dev/null 2>&1; then
  aws s3api create-bucket --bucket "$BUCKET" --region us-east-1 >/dev/null
  aws s3api put-public-access-block --bucket "$BUCKET" --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
  aws s3api put-bucket-tagging --bucket "$BUCKET" --tagging 'TagSet=[{Key=Project,Value=AUICommon}]'
fi
KEY="releases/$(sha256sum "$ZIP" | cut -d' ' -f1).zip"
aws s3 cp "$ZIP" "s3://$BUCKET/$KEY" --only-show-errors
aws cloudformation deploy --stack-name "$STACK" --template-file template.yaml --capabilities CAPABILITY_IAM --parameter-overrides CodeBucket="$BUCKET" CodeKey="$KEY" --tags Project=AUICommon --no-fail-on-empty-changeset
URL=$(aws cloudformation describe-stacks --stack-name "$STACK" --query "Stacks[0].Outputs[?OutputKey=='DeploymentUrl'].OutputValue|[0]" --output text)
echo "Deployment URL: $URL"
curl -fsS "${URL}api/health"; echo
curl -fsS -H 'Content-Type: application/json' -d '{"question":"who i am"}' "${URL}api/atlas"; echo
# An uncertain question should produce bedrock-routed; check independently, not assumed.
curl -fsS -H 'Content-Type: application/json' -d '{"question":"At AUI how can I obtain a written record proving my enrollment"}' "${URL}api/atlas"; echo
aws dynamodb get-item --table-name aui-common-evaluation-quota --key '{"pk":{"S":"evaluation-v1"}}' --consistent-read
