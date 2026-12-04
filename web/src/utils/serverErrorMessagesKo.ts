export const serverErrorMessagesKo: ReadonlyArray<readonly [string, string]> = [
  [
    "Access logging is set by the instance administrator.",
    "접근 기록 설정은 인스턴스 관리자가 정합니다.",
  ],
  ["Organization not found", "조직을 찾을 수 없습니다."],
  [
    "Cannot remove the last owner of an organization. Assign new owner or delete organization.",
    "조직의 마지막 소유자는 제거할 수 없습니다. 새 소유자를 지정하거나 조직을 삭제하세요.",
  ],
  [
    "Project membership does not belong to this organization",
    "이 프로젝트 구성원 정보는 이 조직에 속하지 않습니다.",
  ],
  [
    "Langfuse could not reach the storage. Try again later.",
    "Langfuse가 저장소에 연결하지 못했습니다. 나중에 다시 시도하세요.",
  ],
  [
    "IAM role auth is not available on this Langfuse deployment",
    "이 Langfuse 배포에서는 IAM 역할 인증을 쓸 수 없습니다.",
  ],
  ["The IAM role is not configured", "IAM 역할이 설정되어 있지 않습니다."],
  [
    "IAM role auth requires an Enterprise plan",
    "IAM 역할 인증은 Enterprise 요금제가 필요합니다.",
  ],
  ["The media prefix is too long", "미디어 prefix가 너무 깁니다."],
  [
    "Secret Access Key is required when changing the storage provider, bucket, endpoint, or Access Key ID",
    "저장소 제공자, 버킷, 엔드포인트, Access Key ID를 바꾸려면 Secret Access Key가 필요합니다.",
  ],
  [
    "Access Key ID and Secret Access Key are required",
    "Access Key ID와 Secret Access Key가 필요합니다.",
  ],
  [
    "External media storage is an Enterprise feature. Upgrade your plan to use it.",
    "외부 미디어 저장소는 Enterprise 기능입니다. 사용하려면 요금제를 올리세요.",
  ],
  [
    "Endpoint URL is required for S3-compatible storage",
    "S3 호환 저장소에는 엔드포인트 URL이 필요합니다.",
  ],
  [
    "External media storage integration not found",
    "외부 미디어 저장소 연동을 찾을 수 없습니다.",
  ],
  [
    "External media must use s3://<bucket>/<key>",
    "외부 미디어는 s3://<bucket>/<key> 형식이어야 합니다.",
  ],
  ["External media is not available", "외부 미디어를 쓸 수 없습니다."],
  [
    "The external media storage integration is not available",
    "외부 미디어 저장소 연동을 쓸 수 없습니다.",
  ],
  [
    "The media object must be within the configured prefix",
    "미디어 객체는 설정된 prefix 안에 있어야 합니다.",
  ],
  [
    'Domain "{0}" is not verified for this organization. Verify the domain first in the Verified Domains section.',
    '이 조직에서 도메인 "{0}"이(가) 인증되지 않았습니다. 먼저 인증된 도메인 항목에서 도메인을 인증하세요.',
  ],
  ["SSO configuration not found", "SSO 설정을 찾을 수 없습니다."],
  [
    "could not reach the URL. Verify the issuer URL is correct and reachable from the public internet.",
    "URL에 연결하지 못했습니다. 발급자(issuer) URL이 맞는지, 공개 인터넷에서 접속할 수 있는지 확인하세요.",
  ],
  [
    "returned {0}. Verify the issuer URL is correct.",
    "{0}을(를) 반환했습니다. 발급자(issuer) URL이 맞는지 확인하세요.",
  ],
  ["did not return valid JSON.", "올바른 JSON을 반환하지 않았습니다."],
  ["missing required field(s): {0}.", "필수 필드가 없습니다: {0}."],
  [
    '{0} "{1}" must be reachable from the public internet.',
    '{0} "{1}"은(는) 공개 인터넷에서 접속할 수 있어야 합니다.',
  ],
  [
    "did not report the configured issuer. Check the issuer URL matches exactly.",
    "설정한 발급자(issuer)를 알려 주지 않았습니다. 발급자 URL이 정확히 일치하는지 확인하세요.",
  ],
  [
    'Domain "{0}" is already verified by another organization.',
    '도메인 "{0}"은(는) 이미 다른 조직에서 인증했습니다.',
  ],
  ["Verified domain not found", "인증된 도메인을 찾을 수 없습니다."],
  [
    'Could not find a TXT record at "{0}". DNS changes may take up to 24h to propagate.',
    '"{0}"에서 TXT 레코드를 찾지 못했습니다. DNS 변경이 반영되는 데 최대 24시간이 걸릴 수 있습니다.',
  ],
  [
    'TXT record at "{0}" does not contain the expected value "{1}". Found {2} record(s).',
    '"{0}"의 TXT 레코드에 기대한 값 "{1}"이(가) 없습니다. 찾은 레코드는 {2}개입니다.',
  ],
  [
    'An SSO configuration is active for "{0}". Remove the SSO configuration before deleting this domain.',
    '"{0}"에 SSO 설정이 사용 중입니다. 이 도메인을 삭제하기 전에 SSO 설정을 먼저 제거하세요.',
  ],
  [
    "Gateway analytics only query observations",
    "Gateway 분석은 observation만 조회합니다.",
  ],
  ["Gateway requests are not recorded", "Gateway 요청은 기록되지 않습니다."],
  ["Gateway key not found", "Gateway 키를 찾을 수 없습니다."],
  [
    "The key's models changed since you opened it. Reopen the key and try again.",
    "키를 연 뒤에 키의 모델이 바뀌었습니다. 키를 다시 열고 시도하세요.",
  ],
  ["Gateway API key not found", "Gateway API 키를 찾을 수 없습니다."],
  [
    "Invalid gateway ingestion authorization",
    "올바르지 않은 gateway 수집 인증입니다.",
  ],
  ["Invalid gateway ingestion token", "올바르지 않은 gateway 수집 토큰입니다."],
  [
    "Invalid gateway ingestion token project",
    "올바르지 않은 gateway 수집 토큰 프로젝트입니다.",
  ],
  [
    "AI Gateway is not enabled for this organization",
    "이 조직에서는 AI Gateway를 사용할 수 없습니다.",
  ],
  [
    "Ingestion mode NONE is not available on Langfuse Cloud",
    "수집 모드 NONE은 Langfuse Cloud에서 쓸 수 없습니다.",
  ],
  [
    "A default ingestion project is required unless ingestion mode is NONE",
    "수집 모드가 NONE이 아니면 기본 수집 프로젝트가 필요합니다.",
  ],
  [
    "Default ingestion project must be an active project in the organization",
    "기본 수집 프로젝트는 조직 안의 활성 프로젝트여야 합니다.",
  ],
  ["Duplicate header name: {0}", "헤더 이름이 중복되었습니다: {0}"],
  ["Invalid header name: {0}", "올바르지 않은 헤더 이름입니다: {0}"],
  ["The {0} header cannot be overridden", "{0} 헤더는 덮어쓸 수 없습니다."],
  [
    "The {0} header value must be printable ASCII",
    "{0} 헤더 값은 출력 가능한 ASCII여야 합니다.",
  ],
  ["Provider connection", "제공자 연결"],
  [
    "Errored provider connections need a new API key or a successful retry",
    "오류가 난 제공자 연결은 새 API 키를 넣거나 재시도에 성공해야 합니다.",
  ],
  [
    "A new API key is required when changing the base URL",
    "기본 URL(base URL)을 바꾸려면 새 API 키가 필요합니다.",
  ],
  [
    "Model access changed while this page was open. Reload and try again.",
    "이 페이지를 연 뒤에 모델 접근 설정이 바뀌었습니다. 새로 고치고 다시 시도하세요.",
  ],
  [
    "This connection was changed in the meantime. Reload it and try again.",
    "그동안 이 연결이 바뀌었습니다. 다시 불러오고 시도하세요.",
  ],
  [
    "Amazon Bedrock connections need an AWS region",
    "Amazon Bedrock 연결에는 AWS 리전이 필요합니다.",
  ],
  [
    "Google Vertex AI connections need a location",
    "Google Vertex AI 연결에는 위치(location)가 필요합니다.",
  ],
  [
    "{0} connections do not support a custom base URL or extra headers",
    "{0} 연결은 사용자 지정 기본 URL(base URL)이나 추가 헤더를 지원하지 않습니다.",
  ],
  [
    "Azure connections need the name of a Microsoft Foundry resource",
    "Azure 연결에는 Microsoft Foundry 리소스 이름이 필요합니다.",
  ],
  ["Invalid base URL: {0}", "올바르지 않은 기본 URL(base URL)입니다: {0}"],
  [
    "Invalid base URL: query strings, fragments and {model} are not supported",
    "올바르지 않은 기본 URL(base URL)입니다. 쿼리 문자열, 프래그먼트, {model}은 지원하지 않습니다.",
  ],
  [
    "Azure connections need the name of a Microsoft Foundry resource and optionally of one of its projects",
    "Azure 연결에는 Microsoft Foundry 리소스 이름이 필요하며, 그 안의 프로젝트 이름은 선택으로 넣을 수 있습니다.",
  ],
  ["Provider connection test failed", "제공자 연결 시험에 실패했습니다."],
  [
    "The email queue is unavailable. Try again later.",
    "이메일 대기열을 쓸 수 없습니다. 나중에 다시 시도하세요.",
  ],
  ["Annotation queue not found", "사람 평가 대기열을 찾을 수 없습니다."],
  ["Observation not found", "Observation을 찾을 수 없습니다."],
  ["Queue not found in project", "프로젝트에서 대기열을 찾을 수 없습니다."],
  [
    "Batch action not supported for object type: {0}",
    "이 객체 종류에서는 묶음 작업을 지원하지 않습니다: {0}",
  ],
  [
    "The item to complete was not found, it was likely deleted.",
    "완료할 항목을 찾을 수 없습니다. 이미 삭제된 것 같습니다.",
  ],
  [
    "Fetching annotation queues failed.",
    "사람 평가 대기열을 불러오지 못했습니다.",
  ],
  [
    "Fetching annotation queue count failed.",
    "사람 평가 대기열 개수를 불러오지 못했습니다.",
  ],
  [
    "Fetching annotation queue failed.",
    "사람 평가 대기열을 불러오지 못했습니다.",
  ],
  [
    "Fetching annotation queue by objectId failed.",
    "objectId로 사람 평가 대기열을 불러오지 못했습니다.",
  ],
  [
    "Maximum number of annotation queues reached on Hobby plan.",
    "Hobby 요금제에서 만들 수 있는 사람 평가 대기열 수를 넘었습니다.",
  ],
  [
    "A queue with this name already exists in the project",
    "이 프로젝트에 같은 이름의 대기열이 이미 있습니다.",
  ],
  [
    "Could not create annotation queue, please retry.",
    "사람 평가 대기열을 만들지 못했습니다. 다시 시도하세요.",
  ],
  [
    "Creating annotation queue failed.",
    "사람 평가 대기열을 만들지 못했습니다.",
  ],
  [
    "Updating annotation queue failed.",
    "사람 평가 대기열을 수정하지 못했습니다.",
  ],
  [
    "Deleting annotation queue failed.",
    "사람 평가 대기열을 삭제하지 못했습니다.",
  ],
  [
    "All score configs must belong to this project.",
    "모든 점수 설정은 이 프로젝트에 속해야 합니다.",
  ],
  ["Score config IDs must be unique.", "점수 설정 ID는 서로 달라야 합니다."],
  [
    "At least one of the score config IDs cannot be found for the given project.",
    "이 프로젝트에서 찾을 수 없는 점수 설정 ID가 하나 이상 있습니다.",
  ],
  [
    "A queue with this name already exists.",
    "같은 이름의 대기열이 이미 있습니다.",
  ],
  [
    "Concurrent annotation queue creation conflict. Please retry.",
    "사람 평가 대기열을 동시에 만들다가 충돌했습니다. 다시 시도하세요.",
  ],
  [
    "Annotation queue item not found",
    "사람 평가 대기열 항목을 찾을 수 없습니다.",
  ],
  [
    "User not found or not authorized for this project",
    "사용자를 찾을 수 없거나 이 프로젝트에 대한 권한이 없습니다.",
  ],
  [
    "Verification code does not match the signed-in account.",
    "인증 코드가 로그인한 계정과 맞지 않습니다.",
  ],
  [
    'This code is wrong or has expired. Use "Send another code" to get a new one.',
    '코드가 틀렸거나 만료되었습니다. "Send another code"를 눌러 새 코드를 받으세요.',
  ],
  [
    "Automation with id {0} not found.",
    "ID가 {0}인 자동 실행을 찾을 수 없습니다.",
  ],
  [
    "This operation is only supported on project-notification automations.",
    "이 작업은 프로젝트 알림 자동 실행에서만 지원합니다.",
  ],
  [
    "Repository Dispatch URL is required",
    "Repository Dispatch URL이 필요합니다.",
  ],
  [
    "URL must be a valid GitHub repository dispatch endpoint (e.g., https://api.github.com/repos/owner/repo/dispatches)",
    "URL은 올바른 GitHub repository dispatch 엔드포인트여야 합니다(예: https://api.github.com/repos/owner/repo/dispatches).",
  ],
  ["Invalid webhook URL: {0}", "올바르지 않은 Webhook URL입니다: {0}"],
  [
    "GitHub Personal Access Token is required when changing the dispatch URL",
    "dispatch URL을 바꾸려면 GitHub Personal Access Token이 필요합니다.",
  ],
  ["Event type is required", "이벤트 종류가 필요합니다."],
  [
    "GitHub Personal Access Token is required",
    "GitHub Personal Access Token이 필요합니다.",
  ],
  ["Action with id {0} not found.", "ID가 {0}인 액션을 찾을 수 없습니다."],
  [
    "Invalid webhook configuration for action {0}",
    "액션 {0}의 Webhook 설정이 올바르지 않습니다.",
  ],
  [
    "Slack integration not found. Please connect your Slack workspace first.",
    "Slack 연동을 찾을 수 없습니다. 먼저 Slack 워크스페이스를 연결하세요.",
  ],
  [
    "Send a test message to this channel before saving so it can be resolved.",
    "저장하기 전에 이 채널에 시험 메시지를 보내야 채널을 확인할 수 있습니다.",
  ],
  [
    'Secret header "{0}" must be re-entered when changing the webhook URL',
    'Webhook URL을 바꿀 때는 비밀 헤더 "{0}"을(를) 다시 입력해야 합니다.',
  ],
  [
    'Header "{0}" cannot be made secret without providing a value',
    '값을 넣지 않으면 헤더 "{0}"을(를) 비밀로 만들 수 없습니다.',
  ],
  [
    'Header "{0}" secret status can only be changed when providing a value',
    '값을 넣을 때만 헤더 "{0}"의 비밀 여부를 바꿀 수 있습니다.',
  ],
  [
    "Background migrations are not available in Langfuse Cloud",
    "Langfuse Cloud에서는 백그라운드 마이그레이션을 쓸 수 없습니다.",
  ],
  [
    "Background migration not found",
    "백그라운드 마이그레이션을 찾을 수 없습니다.",
  ],
  [
    "Too many observations selected. Maximum allowed is {0}, but {1} observations match your filters. Please refine your filters to reduce the count.",
    "선택한 observation이 너무 많습니다. 최대 {0}개까지 가능한데, 필터에 맞는 observation이 {1}개입니다. 필터를 좁혀 개수를 줄이세요.",
  ],
  [
    "Creating add-to-dataset action failed.",
    "데이터셋에 추가하는 작업을 만들지 못했습니다.",
  ],
  ["Batch action not found", "묶음 작업을 찾을 수 없습니다."],
  [
    "Events table is not enabled for this instance.",
    "이 인스턴스에서는 events 테이블을 쓸 수 없습니다.",
  ],
  [
    "Selected evaluators are missing or incompatible with batch evaluation.",
    "선택한 평가자가 없거나 묶음 평가와 맞지 않습니다.",
  ],
  ["Evaluator version not found", "평가자 버전을 찾을 수 없습니다."],
  [
    "Code evaluator mappings are managed by Langfuse and cannot be provided.",
    "코드 평가자의 매핑은 Langfuse가 관리하므로 직접 넣을 수 없습니다.",
  ],
  ['Evaluator "{0}": {1}', '평가자 "{0}": {1}'],
  [
    "Evaluator v2 is only available in fast preview.",
    "평가자 v2는 빠른 미리보기에서만 쓸 수 있습니다.",
  ],
  [
    "Creating run-evaluation action failed.",
    "평가 실행 작업을 만들지 못했습니다.",
  ],
  ["Creating export job failed.", "내보내기 작업을 만들지 못했습니다."],
  ["Batch export not found", "묶어 내보내기를 찾을 수 없습니다."],
  [
    "Batch export is not ready for download",
    "묶어 내보내기를 아직 내려받을 수 없습니다.",
  ],
  [
    "The download window for this batch export has expired",
    "이 묶어 내보내기의 내려받기 기한이 지났습니다.",
  ],
  [
    "Your export started at {0} is still running. Wait for it to finish or cancel it under Settings > Exports.",
    "{0}에 시작한 내보내기가 아직 진행 중입니다. 끝날 때까지 기다리거나 설정 > 내보내기에서 취소하세요.",
  ],
  [
    "scheduled-blob-exports entitlement required for this feature.",
    "이 기능에는 scheduled-blob-exports 사용 권한이 필요합니다.",
  ],
  [
    "Failed to get blob storage integration",
    "저장소 연동을 불러오지 못했습니다.",
  ],
  [
    "Failed to update blob storage integration",
    "저장소 연동을 수정하지 못했습니다.",
  ],
  [
    "Failed to delete blob storage integration",
    "저장소 연동을 삭제하지 못했습니다.",
  ],
  [
    "Blob storage integration not found for this project",
    "이 프로젝트에서 저장소 연동을 찾을 수 없습니다.",
  ],
  ["Blob storage integration is disabled", "저장소 연동이 꺼져 있습니다."],
  [
    "BlobStorageIntegrationProcessingQueue not initialized",
    "BlobStorageIntegrationProcessingQueue가 초기화되지 않았습니다.",
  ],
  [
    "Failed to trigger blob storage integration run",
    "저장소 연동 실행을 시작하지 못했습니다.",
  ],
  [
    "Blob storage integration not found for this project. Please save your configuration first.",
    "이 프로젝트에서 저장소 연동을 찾을 수 없습니다. 먼저 설정을 저장하세요.",
  ],
  ["Validation failed: {0}", "검증에 실패했습니다: {0}"],
  [
    "GCS credentials must be a GCP service account JSON key",
    "GCS 인증 정보는 GCP 서비스 계정 JSON 키여야 합니다.",
  ],
  [
    "Invalid GCP service account JSON key",
    "올바르지 않은 GCP 서비스 계정 JSON 키입니다.",
  ],
  [
    "IAM role auth is only available for Amazon S3",
    "IAM 역할 인증은 Amazon S3에서만 쓸 수 있습니다.",
  ],
  [
    "IAM role auth requires the bucket's AWS region",
    "IAM 역할 인증에는 버킷의 AWS 리전이 필요합니다.",
  ],
  ["The export prefix is too long", "내보내기 prefix가 너무 깁니다."],
  [
    "Invalid blob storage endpoint: {0}",
    "올바르지 않은 저장소 엔드포인트입니다: {0}",
  ],
  [
    "Secret access key is required when changing the storage provider, bucket, endpoint, or access key ID",
    "저장소 제공자, 버킷, 엔드포인트, access key ID를 바꾸려면 secret access key가 필요합니다.",
  ],
  [
    "A GCP service account JSON key or default credentials is required",
    "GCP 서비스 계정 JSON 키 또는 기본 인증 정보가 필요합니다.",
  ],
  ["Secret access key is required", "Secret access key가 필요합니다."],
  [
    "Comment not found within authorized project",
    "인증된 프로젝트 안에서 의견을 찾을 수 없습니다.",
  ],
  [
    "authorUserId must belong to a member of the organization that owns the authenticated project.",
    "authorUserId는 인증된 프로젝트를 가진 조직의 구성원이어야 합니다.",
  ],
  ["Time filter required", "시간 필터가 필요합니다."],
  ["Query not found", "쿼리를 찾을 수 없습니다."],
  [
    "v2 queries are not available on this deployment",
    "이 배포에서는 v2 쿼리를 쓸 수 없습니다.",
  ],
  ["Dashboard not found", "대시보드를 찾을 수 없습니다."],
  ["Source dashboard not found", "원본 대시보드를 찾을 수 없습니다."],
  ["Dashboard {0} not found", "대시보드 {0}을(를) 찾을 수 없습니다."],
  [
    "Dashboard preset {0} not found",
    "대시보드 프리셋 {0}을(를) 찾을 수 없습니다.",
  ],
  [
    "Dashboard widget {0} not found",
    "대시보드 위젯 {0}을(를) 찾을 수 없습니다.",
  ],
  ["Placement {0} already exists", "위젯 배치 {0}이(가) 이미 있습니다."],
  ["Placement {0} not found", "위젯 배치 {0}을(를) 찾을 수 없습니다."],
  ["Dataset id must not be empty", "데이터셋 ID는 비워 둘 수 없습니다"],
  ["Dataset name already in use", "이미 사용 중인 데이터셋 이름입니다"],
  [
    "Schema validation failed for {0} item(s). Details: {1}",
    "데이터셋 항목 {0}개에서 스키마 검증에 실패했습니다. 자세한 내용: {1}",
  ],
  [
    "Dataset {0} not found in project {1}",
    "프로젝트 {1}에서 데이터셋을 찾을 수 없습니다: {0}",
  ],
  ["Dataset item not found", "데이터셋 항목을 찾을 수 없습니다"],
  [
    "File size must be less than {0} bytes",
    "파일 크기는 {0}바이트보다 작아야 합니다",
  ],
  [
    "The dataset you are trying to delete has likely been deleted",
    "삭제하려는 데이터셋이 이미 삭제되었을 수 있습니다",
  ],
  [
    "Either datasetIds, folderPaths, or a batch action query must be provided to delete datasets.",
    "데이터셋을 삭제하려면 datasetIds, folderPaths, 또는 일괄 작업 쿼리 중 하나가 필요합니다.",
  ],
  ["Dataset not found", "데이터셋을 찾을 수 없습니다"],
  ["Dataset run not found", "평가 실행을 찾을 수 없습니다"],
  ["Invalid remote run URL: {0}", "원격 실행 URL이 올바르지 않습니다: {0}"],
  [
    "Secret headers must be re-entered when changing the remote experiment URL",
    "원격 평가 실행 URL을 바꿀 때는 비밀 헤더를 다시 입력해야 합니다",
  ],
  [
    "No remote run URL configured for this dataset",
    "이 데이터셋에 설정된 원격 실행 URL이 없습니다",
  ],
  [
    "Schema validation failed for {0} item(s)",
    "데이터셋 항목 {0}개에서 스키마 검증에 실패했습니다",
  ],
  [
    "The dataset item with id {0} already exists in a dataset other than {1}",
    "ID가 {0}인 데이터셋 항목이 {1} 이외의 다른 데이터셋에 이미 있습니다",
  ],
  [
    "Dataset item {0} was modified concurrently. Please retry the request.",
    "데이터셋 항목 {0}이(가) 동시에 수정되었습니다. 요청을 다시 시도하세요.",
  ],
  [
    "Missing projectId in scope. Are you using an organization key?",
    "범위에 projectId가 없습니다. 조직 키를 사용 중인지 확인하세요.",
  ],
  ["Trace not found", "Trace를 찾을 수 없습니다"],
  [
    "Dataset run not found for the given project and dataset id",
    "주어진 프로젝트와 데이터셋 ID로 평가 실행을 찾을 수 없습니다",
  ],
  [
    'Duplicate header "{0}" (header names are case-insensitive)',
    '헤더 "{0}"이(가) 중복되었습니다 (헤더 이름은 대소문자를 구분하지 않습니다)',
  ],
  [
    'Header "{0}" is set by Langfuse and cannot be overridden',
    '헤더 "{0}"은(는) Langfuse가 설정하므로 덮어쓸 수 없습니다',
  ],
  [
    "Usage ({0}) exceeds the limit ({1}) for entitlement: {2}",
    "사용량({0})이 한도({1})를 넘었습니다. 권한 항목: {2}",
  ],
  ["Invalid model params: {0}", "모델 매개변수가 올바르지 않습니다: {0}"],
  ["Default evaluation model not found", "기본 평가 모델을 찾을 수 없습니다"],
  [
    "No valid llm model found for this project",
    "이 프로젝트에서 사용할 수 있는 LLM 모델을 찾을 수 없습니다",
  ],
  [
    "Model configuration not valid for evaluation. {0}",
    "평가에 사용할 수 없는 모델 설정입니다. {0}",
  ],
  ["Code evals are not enabled", "코드 평가가 켜져 있지 않습니다"],
  [
    "This code evaluator language is not supported by the configured dispatcher.",
    "설정된 실행기가 이 코드 평가자의 언어를 지원하지 않습니다.",
  ],
  [
    'Creating a new evaluator version would invalidate the evaluator "{0}" because it is missing mappings for new evaluator variables: {1}. Remove the new variable(s) from the template, or delete the evaluator "{2}" and recreate it with a complete mapping.',
    '평가자 새 버전을 만들면 평가자 "{0}"이(가) 못 쓰게 됩니다. 새 평가자 변수 {1}의 연결이 없기 때문입니다. 틀에서 새 변수를 빼거나, 평가자 "{2}"을(를) 삭제하고 연결을 모두 갖춰 다시 만드세요.',
  ],
  [
    "Blocked built-in evaluators cannot be activated",
    "차단된 기본 제공 평가자는 켤 수 없습니다",
  ],
  [
    "Built-in evaluators cannot be edited",
    "기본 제공 평가자는 수정할 수 없습니다",
  ],
  [
    'Evaluator template "{0}" changed while this form was open. Reload the page and configure the latest version before creating this evaluator. Missing mappings: {1}.',
    '이 양식을 여는 동안 평가자 틀 "{0}"이(가) 바뀌었습니다. 페이지를 새로 고치고 최신 버전으로 설정한 뒤 이 평가자를 만드세요. 없는 연결: {1}.',
  ],
  ["Evaluator not found", "평가자를 찾을 수 없습니다"],
  [
    "Evaluator name and type cannot change between versions",
    "버전이 바뀌어도 평가자의 이름과 종류는 바꿀 수 없습니다",
  ],
  ["Evaluator version was not created", "평가자 버전이 만들어지지 않았습니다"],
  [
    "Langfuse managed template not found",
    "Langfuse가 관리하는 틀을 찾을 수 없습니다",
  ],
  ["Evaluator type cannot be changed.", "평가자 종류는 바꿀 수 없습니다."],
  ["Evaluation rule not found", "평가 규칙을 찾을 수 없습니다"],
  [
    "Evaluation rule not found after update",
    "수정한 뒤 평가 규칙을 찾을 수 없습니다",
  ],
  [
    "Langfuse-managed evaluators cannot be deleted",
    "Langfuse가 관리하는 평가자는 삭제할 수 없습니다",
  ],
  [
    "Trace- and dataset-level evaluators are no longer available. Create an observation- or experiment-level evaluator instead.",
    "Trace 단위와 데이터셋 단위 평가자는 더 이상 쓸 수 없습니다. 대신 Observation 단위나 평가 실행 단위 평가자를 만드세요.",
  ],
  [
    "Variable mapping does not match evaluator target.",
    "변수 연결이 평가자의 대상과 맞지 않습니다.",
  ],
  ["Evaluator template not found", "평가자 틀을 찾을 수 없습니다"],
  ["Job not found", "작업을 찾을 수 없습니다"],
  [
    "The evaluator ran on existing traces already. This cannot be changed anymore.",
    "이 평가자는 이미 기존 Trace에서 실행되었습니다. 더 이상 바꿀 수 없습니다.",
  ],
  [
    "The evaluator is running on existing traces only and cannot be deactivated.",
    "이 평가자는 기존 Trace에서만 실행 중이라 끌 수 없습니다.",
  ],
  [
    "An evaluator with this id already exists",
    "같은 ID의 평가자가 이미 있습니다",
  ],
  [
    'Multiple evaluators named "{0}" exist in this project',
    '이 프로젝트에 "{0}"(이)라는 이름의 평가자가 여러 개 있습니다',
  ],
  [
    'An evaluator named "{0}" already exists with a different type',
    '"{0}"(이)라는 이름의 평가자가 이미 있으며 종류가 다릅니다',
  ],
  [
    "Either evaluatorId or definition is required",
    "evaluatorId 또는 definition 중 하나가 필요합니다",
  ],
  ["Evaluator type cannot be changed", "평가자 종류는 바꿀 수 없습니다"],
  ["Invalid cursor format", "cursor 형식이 올바르지 않습니다"],
  [
    "Evaluator variables must match the prompt variables",
    "평가자 변수는 Prompt 변수와 같아야 합니다",
  ],
  [
    "Evaluator variable mapping is invalid",
    "평가자 변수 연결이 올바르지 않습니다",
  ],
  [
    "Duplicate mappings for evaluator variables: {0}",
    "평가자 변수의 연결이 중복되었습니다: {0}",
  ],
  [
    "Mappings reference unknown evaluator variables: {0}",
    "알 수 없는 평가자 변수를 가리키는 연결이 있습니다: {0}",
  ],
  [
    "Missing mappings for evaluator variables: {0}",
    "연결이 없는 평가자 변수가 있습니다: {0}",
  ],
  [
    "Decision-model evaluators need at least one state field",
    "판정 모델 평가자에는 상태 필드가 하나 이상 필요합니다",
  ],
  [
    "An enabled evaluation rule requires at least one evaluator assignment",
    "켜져 있는 평가 규칙에는 평가자 지정이 하나 이상 필요합니다",
  ],
  ["Assignment not found", "지정을 찾을 수 없습니다"],
  [
    "An evaluator can only be attached once to an evaluation rule",
    "평가자 하나는 평가 규칙에 한 번만 붙일 수 있습니다",
  ],
  [
    "Legacy evaluation rules cannot be re-enabled",
    "이전 방식의 평가 규칙은 다시 켤 수 없습니다",
  ],
  [
    "Legacy evaluation rules can only be deactivated or deleted",
    "이전 방식의 평가 규칙은 끄거나 삭제만 할 수 있습니다",
  ],
  [
    "Evaluator assignments on legacy evaluation rules are read-only",
    "이전 방식의 평가 규칙에 붙은 평가자 지정은 읽기만 할 수 있습니다",
  ],
  [
    "Topic filters are not available here.",
    "여기서는 Topics 필터를 쓸 수 없습니다.",
  ],
  [
    "Transcripts require internal access or the Session Timeline preview.",
    "대화 기록 보기는 내부 접근 권한이나 Session Timeline 미리 보기가 필요합니다.",
  ],
  [
    "Transcripts need the events-backed trace view.",
    "대화 기록 보기에는 이벤트 기반 Trace 보기가 필요합니다.",
  ],
  ["Trace timestamp is required.", "Trace 시각이 필요합니다."],
  [
    "Topics transcripts require internal access.",
    "Topics의 대화 기록 보기는 내부 접근 권한이 필요합니다.",
  ],
  [
    "Topics transcripts need the events-backed trace view.",
    "Topics의 대화 기록 보기에는 이벤트 기반 Trace 보기가 필요합니다.",
  ],
  ["Experiment creation failed", "평가 실행을 만들지 못했습니다"],
  ["User not found", "사용자를 찾을 수 없습니다"],
  [
    "Feedback submission is not configured for this deployment",
    "이 배포에는 의견 보내기가 설정되어 있지 않습니다",
  ],
  [
    "Unauthorized, user does not have access to entitlement: in-app-agent",
    "권한이 없습니다. 사용자에게 in-app-agent 권한이 없습니다",
  ],
  [
    "In-app agent is not enabled for this organization",
    "이 조직에서는 앱 안 에이전트를 켜지 않았습니다",
  ],
  ["Approval request not found", "승인 요청을 찾을 수 없습니다"],
  ["User is not a member of this project", "이 프로젝트의 구성원이 아닙니다"],
  [
    "Feedback can only be submitted for assistant text messages",
    "의견은 어시스턴트의 텍스트 메시지에만 보낼 수 있습니다",
  ],
  [
    "Feedback can only be submitted for persisted assistant messages",
    "의견은 저장된 어시스턴트 메시지에만 보낼 수 있습니다",
  ],
  [
    "The assistant telemetry project is an internal surface.",
    "어시스턴트 텔레메트리 프로젝트는 내부용입니다.",
  ],
  ["Unauthenticated", "로그인하지 않았습니다"],
  [
    "Invalid Bedrock credentials. Expected a JSON object with either {accessKeyId, secretAccessKey} or {apiKey}.",
    "Bedrock 인증 정보가 올바르지 않습니다. {accessKeyId, secretAccessKey} 또는 {apiKey}가 들어 있는 JSON 객체여야 합니다.",
  ],
  [
    "Default AWS credentials are only allowed for Bedrock in self-hosted deployments.",
    "기본 AWS 인증 정보는 직접 설치(self-hosted)한 배포의 Bedrock에서만 쓸 수 있습니다.",
  ],
  [
    "Default GCP credentials (ADC) are only allowed for Vertex AI in self-hosted deployments.",
    "기본 GCP 인증 정보(ADC)는 직접 설치(self-hosted)한 배포의 Vertex AI에서만 쓸 수 있습니다.",
  ],
  [
    "Missing environment variable: `ENCRYPTION_KEY`. Please consult our docs: https://langfuse.com/self-hosting",
    "환경 변수 `ENCRYPTION_KEY`가 없습니다. 문서를 확인하세요: https://langfuse.com/self-hosting",
  ],
  [
    "Project and organization connections with the same provider name must use the same adapter.",
    "이름이 같은 프로젝트 연결과 조직 연결은 같은 adapter를 써야 합니다.",
  ],
  [
    "There already exists an API key for this provider.",
    "이 provider의 API 키가 이미 있습니다.",
  ],
  ["LLM connection not found", "LLM 연결을 찾을 수 없습니다"],
  [
    "Provider and adapter cannot be changed",
    "provider와 adapter는 바꿀 수 없습니다",
  ],
  [
    "Secret key is required when changing the base URL",
    "기본 URL을 바꿀 때는 비밀 키가 필요합니다",
  ],
  [
    "An LLM Schema with this name already exists in this project",
    "이 프로젝트에 같은 이름의 LLM 스키마가 이미 있습니다",
  ],
  ["Creating LLM Schema failed", "LLM 스키마를 만들지 못했습니다"],
  ["Fetching LLM Schemas failed", "LLM 스키마를 불러오지 못했습니다"],
  ["LLM Schema not found", "LLM 스키마를 찾을 수 없습니다"],
  [
    "Another LLM Schema with this name already exists in this project",
    "이 프로젝트에 같은 이름의 다른 LLM 스키마가 이미 있습니다",
  ],
  ["Updating LLM Schema failed", "LLM 스키마를 수정하지 못했습니다"],
  ["Deleting LLM Schema failed", "LLM 스키마를 삭제하지 못했습니다"],
  [
    "An LLM Tool with this name already exists in this project",
    "이 프로젝트에 같은 이름의 LLM 도구가 이미 있습니다",
  ],
  ["Creating LLM Tool failed", "LLM 도구를 만들지 못했습니다"],
  ["Fetching LLM Tools failed", "LLM 도구를 불러오지 못했습니다"],
  ["LLM Tool not found", "LLM 도구를 찾을 수 없습니다"],
  [
    "Another LLM Tool with this name already exists in this project",
    "이 프로젝트에 같은 이름의 다른 LLM 도구가 이미 있습니다",
  ],
  ["Updating LLM Tool failed", "LLM 도구를 수정하지 못했습니다"],
  ["Deleting LLM Tool failed", "LLM 도구를 삭제하지 못했습니다"],
  [
    "Annotation queue assignment not found",
    "사람 평가 대기열 지정을 찾을 수 없습니다",
  ],
  [
    '{0}.{1} Call getMetricsSchema with view "{2}" for broader query schema details; use the widget-compatible values listed above when present.',
    '{0}.{1} 더 넓은 쿼리 스키마 정보는 view "{2}"로 getMetricsSchema를 호출하세요. 위에 나온 위젯과 호환되는 값이 있으면 그 값을 쓰세요.',
  ],
  [
    "This tool is not available on deployments running in Langfuse v4 events_only mode. Use the experiments tools instead. Learn more about Langfuse v4 at: https://langfuse.com/docs/v4",
    "이 도구는 Langfuse v4 events_only 모드로 실행 중인 배포에서는 쓸 수 없습니다. 대신 평가 실행 도구를 쓰세요. Langfuse v4 자세히 보기: https://langfuse.com/docs/v4",
  ],
  [
    "This rule uses internal evaluators that are not visible through MCP. Update its evaluator assignments in the Langfuse UI.",
    "이 규칙은 MCP에 보이지 않는 내부 평가자를 씁니다. Langfuse 화면에서 평가자 지정을 수정하세요.",
  ],
  [
    "Invalid orderBy field: {0}. Use returned metric aliases like 'sum_totalCost' or fields returned by getMetricsSchema.",
    "orderBy 필드가 올바르지 않습니다: {0}. 'sum_totalCost' 같은 반환된 지표 별칭이나 getMetricsSchema가 반환한 필드를 쓰세요.",
  ],
  [
    "Observation {0} not found within the supplied period ({1} to {2}).",
    "주어진 기간({1} ~ {2}) 안에서 Observation을 찾을 수 없습니다: {0}",
  ],
  [
    "Filter values are not available for column {0}",
    "이 열에서는 필터 값을 쓸 수 없습니다: {0}",
  ],
  [
    "listObservations requires fromStartTime before toStartTime with a maximum range of 14 days (336 elapsed hours). For example, 2026-10-01T00:00:00Z to 2026-10-15T00:00:00Z is valid; 2026-10-15T23:59:59Z exceeds the limit. Split longer ranges into adjacent requests of at most 336 hours each.",
    "listObservations는 fromStartTime이 toStartTime보다 앞서야 하며, 범위는 최대 14일(336시간)입니다. 예를 들어 2026-10-01T00:00:00Z ~ 2026-10-15T00:00:00Z는 되고, 2026-10-15T23:59:59Z는 한도를 넘습니다. 더 긴 범위는 각각 336시간 이내의 연속된 요청으로 나누세요.",
  ],
  [
    "Projecting observation input or output by date supports a maximum limit of {0}.",
    "날짜로 Observation 입력이나 출력을 가져올 때는 한도를 최대 {0}까지만 쓸 수 있습니다.",
  ],
  ["Score not found", "점수를 찾을 수 없습니다"],
  ["Missing Host header", "Host 헤더가 없습니다"],
  ["Invalid Host header: {0}", "Host 헤더가 올바르지 않습니다: {0}"],
  ["Invalid Origin header: {0}", "Origin 헤더가 올바르지 않습니다: {0}"],
  ["{0} Allowed: {1}.", "{0} 허용: {1}."],
  ["Media asset not found", "미디어를 찾을 수 없습니다"],
  ["Media not yet uploaded", "미디어가 아직 올라오지 않았습니다"],
  [
    "Media upload failed with status {0}:   {1}",
    "미디어 올리기에 실패했습니다. 상태 {0}: \\n {1}",
  ],
  [
    "Media asset {0} not found in project {1}",
    "프로젝트 {1}에서 미디어를 찾을 수 없습니다: {0}",
  ],
  ["Internal server error", "서버 내부 오류"],
  ["Mixpanel Project Token is required", "Mixpanel Project Token이 필요합니다"],
  ["Mixpanel integration not found", "Mixpanel 연동을 찾을 수 없습니다"],
  ["No model with this id found.", "이 ID의 모델을 찾을 수 없습니다."],
  [
    "matchPattern is not a valid regex pattern (Postgres)",
    "matchPattern이 올바른 정규식(Postgres)이 아닙니다",
  ],
  [
    "Model name '{0}' already exists in project",
    "모델 이름 '{0}'이(가) 프로젝트에 이미 있습니다",
  ],
  ["Failed to fetch created model", "만든 모델을 불러오지 못했습니다"],
  ["Failed to fetch upserted model", "upsert한 모델을 불러오지 못했습니다"],
  [
    "No model with this id found. Note: You cannot delete built-in models, override them with a model with the same name.",
    "이 ID의 모델을 찾을 수 없습니다. 참고: 기본 제공 모델은 삭제할 수 없습니다. 같은 이름의 모델로 덮어쓰세요.",
  ],
  [
    "Natural language filtering is not available in self-hosted deployments.",
    "직접 설치(self-hosted)한 배포에서는 자연어 필터를 쓸 수 없습니다.",
  ],
  ["Project not found.", "프로젝트를 찾을 수 없습니다."],
  [
    "Natural language filtering is not enabled for this organization.",
    "이 조직에서는 자연어 필터를 켜지 않았습니다.",
  ],
  [
    "Langfuse AI filters environment variables not configured. Please set LANGFUSE_AI_FEATURES_PUBLIC_KEY and LANGFUSE_AI_FEATURES_SECRET_KEY variables.",
    "Langfuse AI 필터 환경 변수가 설정되어 있지 않습니다. LANGFUSE_AI_FEATURES_PUBLIC_KEY와 LANGFUSE_AI_FEATURES_SECRET_KEY 변수를 설정하세요.",
  ],
  [
    "The AI backend currently appears to be unavailable. Please try again later.",
    "AI 백엔드를 지금 쓸 수 없는 것 같습니다. 나중에 다시 시도하세요.",
  ],
  [
    "Feature preview defaults are unavailable for the demo organization",
    "체험 조직에서는 미리 보기 기능의 기본값을 쓸 수 없습니다",
  ],
  [
    "Enable and test this preview in your personal Feature Preview settings before enabling it for the organization.",
    "조직에서 켜기 전에, 먼저 개인 Feature Preview 설정에서 이 미리 보기를 켜고 시험해 보세요.",
  ],
  [
    "You do not have permission to create organizations",
    "조직을 만들 권한이 없습니다",
  ],
  [
    "AI telemetry controls are only available on Langfuse Cloud.",
    "AI 텔레메트리 설정은 Langfuse Cloud에서만 쓸 수 있습니다.",
  ],
  [
    "AI telemetry controls are only available when the AI-features project is configured.",
    "AI 텔레메트리 설정은 AI 기능 프로젝트가 설정되어 있을 때만 쓸 수 있습니다.",
  ],
  [
    "Please delete or transfer all projects before deleting the organization.",
    "조직을 삭제하기 전에 모든 프로젝트를 삭제하거나 옮기세요.",
  ],
  [
    "Deletion of your projects is still being processed, please try deleting the organization later",
    "프로젝트 삭제가 아직 처리 중입니다. 나중에 조직을 삭제해 보세요",
  ],
  [
    "Failed to cancel billing subscription prior to organization deletion",
    "조직을 삭제하기 전에 결제 구독을 취소하지 못했습니다",
  ],
  [
    "Invalid PagerDuty action configuration",
    "PagerDuty 작업 설정이 올바르지 않습니다",
  ],
  ["PagerDuty routing key is required", "PagerDuty routing key가 필요합니다"],
  [
    "Enter a PagerDuty routing key to send a test event",
    "테스트 이벤트를 보내려면 PagerDuty routing key를 입력하세요",
  ],
  [
    "PagerDuty did not accept the test event. Check the routing key and region. ({0})",
    "PagerDuty가 테스트 이벤트를 받지 않았습니다. routing key와 지역을 확인하세요. ({0})",
  ],
  [
    "Insufficient permissions to execute playground.",
    "플레이그라운드를 실행할 권한이 없습니다.",
  ],
  ["Access denied", "접근이 거부되었습니다."],
  [
    "No {0} API key found in project. Please add one in the project settings.",
    "프로젝트에서 {0} API 키를 찾을 수 없습니다. 프로젝트 설정에서 추가하세요.",
  ],
  [
    "PostHog Project API Key is required when changing the hostname",
    "호스트 이름을 바꾸려면 PostHog 프로젝트 API 키가 필요합니다.",
  ],
  [
    "PostHog Project API Key is required",
    "PostHog 프로젝트 API 키가 필요합니다.",
  ],
  ["PostHog integration not found", "PostHog 연동을 찾을 수 없습니다."],
  [
    "Deleting the AI Gateway ingestion project requires the gateway:manage permission.",
    "AI Gateway 수집 프로젝트를 삭제하려면 gateway:manage 권한이 필요합니다.",
  ],
  [
    "A project with this name already exists in your organization",
    "조직에 같은 이름의 프로젝트가 이미 있습니다.",
  ],
  ["Project not found", "프로젝트를 찾을 수 없습니다."],
  [
    "Prompt name must be at most {0} characters",
    "Prompt 이름은 {0}자 이하여야 합니다.",
  ],
  [
    "Previous versions have different prompt type. Create a new prompt with a different name.",
    "이전 버전과 Prompt 종류가 다릅니다. 다른 이름으로 새 Prompt를 만드세요.",
  ],
  [
    "Cannot create prompt, variables and placeholders must be unique, the following are not: {0}",
    "Prompt를 만들 수 없습니다. 변수와 placeholder는 서로 겹치면 안 됩니다. 겹친 것: {0}",
  ],
  [
    "A prompt version was created concurrently. Please retry.",
    "다른 곳에서 동시에 Prompt 버전이 만들어졌습니다. 다시 시도하세요.",
  ],
  [
    "Prompt name {0} already exists in project {1}",
    "Prompt 이름 {0}이(가) 프로젝트 {1}에 이미 있습니다.",
  ],
  ["Existing prompt not found: {0}", "기존 Prompt를 찾을 수 없습니다: {0}"],
  [
    'Prompts already exist under the target path "{0}/". Please choose a different target path.',
    '대상 경로 "{0}/" 아래에 이미 Prompt가 있습니다. 다른 대상 경로를 고르세요.',
  ],
  [
    'No prompts found under the source path "{0}/".',
    '원본 경로 "{0}/" 아래에서 Prompt를 찾을 수 없습니다.',
  ],
  [
    'Cannot duplicate folder with latest-only copies and rewritten prompt references. Reference "{0}" would not point to an equivalent dependency in the copied folder. Copy all versions or disable reference rewriting.',
    '최신 버전만 복사하면서 Prompt 참조를 다시 쓰는 방식으로는 폴더를 복제할 수 없습니다. 참조 "{0}"이(가) 복사된 폴더 안에서 같은 의존 대상을 가리키지 못합니다. 모든 버전을 복사하거나 참조 다시 쓰기를 끄세요.',
  ],
  [
    "Cannot specify both version and label",
    "버전과 이름표를 함께 지정할 수 없습니다.",
  ],
  ["Prompt not found", "Prompt를 찾을 수 없습니다."],
  [
    "Other prompts are depending on prompt versions you are trying to delete:  {0}  Please delete the dependent prompts first.",
    "다른 Prompt가 삭제하려는 Prompt 버전에 의존하고 있습니다.\\n\\n{0}\\n\\n의존하는 Prompt를 먼저 삭제하세요.",
  ],
  ["Prompt not found: {0}", "Prompt를 찾을 수 없습니다: {0}"],
  [
    "Other prompts are depending on the prompt label you are trying to remove:  {0}  Please delete the dependent prompts first.",
    "다른 Prompt가 제거하려는 Prompt 이름표에 의존하고 있습니다.\\n\\n{0}\\n\\n의존하는 Prompt를 먼저 삭제하세요.",
  ],
  [
    "Prompt '{0}' version {1} not found in project",
    "프로젝트에서 Prompt '{0}'의 버전 {1}을(를) 찾을 수 없습니다.",
  ],
  [
    "Either promptName or pathPrefix must be provided",
    "promptName 또는 pathPrefix 중 하나는 반드시 있어야 합니다.",
  ],
  [
    "Other prompts are depending on the prompt version you are trying to delete:  {0}  Please delete the dependent prompts first.",
    "다른 Prompt가 삭제하려는 Prompt 버전에 의존하고 있습니다.\\n\\n{0}\\n\\n의존하는 Prompt를 먼저 삭제하세요.",
  ],
  ["Prompt not found.", "Prompt를 찾을 수 없습니다."],
  [
    "You cannot protect the label '{0}' as this would effectively block prompt creation.",
    "이름표 '{0}'을(를) 보호할 수 없습니다. Prompt를 만들 수 없게 되기 때문입니다.",
  ],
  [
    "Project has {0} prompt versions which exceeds the export limit of 10,000. Please contact support for bulk exports of large projects.",
    "프로젝트에 Prompt 버전이 {0}개 있어 내보내기 한도인 10,000개를 넘습니다. 큰 프로젝트를 묶어 내보내려면 지원팀에 문의하세요.",
  ],
  [
    "Import would create {0} new prompts and exceed the project limit of {1} prompts ({2} existing).",
    "가져오면 새 Prompt가 {0}개 만들어져 프로젝트 한도인 {1}개를 넘습니다(현재 {2}개).",
  ],
  ["{0}   Protected labels are: {1}", "{0}\\n\\n 보호된 이름표: {1}"],
  [
    "You do not have the required access rights",
    "필요한 접근 권한이 없습니다.",
  ],
  [
    "Organization does not have the required entitlement to set project roles",
    "조직에 프로젝트 역할을 지정할 수 있는 자격이 없습니다.",
  ],
  ["Org not found", "조직을 찾을 수 없습니다."],
  [
    "User is already a member of this organization",
    "이미 이 조직의 구성원입니다.",
  ],
  [
    "User is already a member of this project",
    "이미 이 프로젝트의 구성원입니다.",
  ],
  [
    "A pending membership invitation with this email and organization already exists",
    "이 이메일과 조직으로 보낸 초대가 이미 대기 중입니다.",
  ],
  ["Organization membership not found", "조직 구성원 정보를 찾을 수 없습니다."],
  [
    "You do not have access to delete organization members",
    "조직 구성원을 삭제할 권한이 없습니다.",
  ],
  [
    "You do not have sufficient rights to delete this invitation.",
    "이 초대를 삭제할 권한이 충분하지 않습니다.",
  ],
  [
    "Feature previews cannot be managed in the demo organization",
    "데모 조직에서는 기능 미리보기를 관리할 수 없습니다.",
  ],
  [
    "You can only change this user's feature flags if you are an administrator in every organization they belong to.",
    "이 사용자가 속한 모든 조직에서 관리자일 때만 이 사용자의 기능 플래그를 바꿀 수 있습니다.",
  ],
  [
    "The provided userId does not match the organization membership",
    "전달된 userId가 조직 구성원 정보와 일치하지 않습니다.",
  ],
  [
    "You cannot grant/edit a role higher than your own",
    "자신보다 높은 역할은 부여하거나 수정할 수 없습니다.",
  ],
  [
    "Forbidden, user does not have access to this resource or action",
    "접근이 금지되었습니다. 이 자원이나 동작에 대한 권한이 없습니다.",
  ],
  [
    "AI filter generation is not available for this view",
    "이 보기에서는 AI 필터 생성을 쓸 수 없습니다.",
  ],
  [
    "AI features are not enabled for this organization.",
    "이 조직에서는 AI 기능이 켜져 있지 않습니다.",
  ],
  [
    "A session view with this name already exists.",
    "같은 이름의 Session 저장한 보기가 이미 있습니다.",
  ],
  ["Session view not found.", "Session 저장한 보기를 찾을 수 없습니다."],
  [
    "Only the creator or a project administrator can edit this view.",
    "만든 사람 또는 프로젝트 관리자만 이 보기를 수정할 수 있습니다.",
  ],
  ["Session view no longer exists.", "Session 저장한 보기가 더 이상 없습니다."],
  [
    "Only the creator or a project administrator can delete this view.",
    "만든 사람 또는 프로젝트 관리자만 이 보기를 삭제할 수 있습니다.",
  ],
  [
    "SKILL.md must start with YAML frontmatter delimited by ---",
    "SKILL.md는 ---로 구분된 YAML frontmatter로 시작해야 합니다.",
  ],
  [
    "SKILL.md frontmatter is invalid: {0}",
    "SKILL.md의 frontmatter가 올바르지 않습니다: {0}",
  ],
  [
    "SKILL.md frontmatter is invalid",
    "SKILL.md의 frontmatter가 올바르지 않습니다.",
  ],
  [
    "SKILL.md frontmatter must be an object",
    "SKILL.md의 frontmatter는 객체여야 합니다.",
  ],
  ["Skill resource not found", "Skill 자료를 찾을 수 없습니다."],
  [
    "One or more skill files not found",
    "Skill 파일을 하나 이상 찾을 수 없습니다.",
  ],
  [
    "Unsupported skill filter: {0} ({1})",
    "지원하지 않는 Skill 필터입니다: {0} ({1})",
  ],
  ["Skill version not found", "Skill 버전을 찾을 수 없습니다."],
  ["Skill not found", "Skill을 찾을 수 없습니다."],
  [
    "A skill must not contain more than {0} files",
    "Skill에는 파일을 {0}개보다 많이 넣을 수 없습니다.",
  ],
  [
    "One or more referenced skill blobs were not found",
    "참조된 Skill blob을 하나 이상 찾을 수 없습니다.",
  ],
  [
    "A skill must not exceed {0} UTF-8 bytes in total",
    "Skill의 전체 크기는 UTF-8 기준 {0}바이트를 넘을 수 없습니다.",
  ],
  ["Skill instructions were not found", "Skill 지침을 찾을 수 없습니다."],
  [
    "This archive is too large to import.",
    "이 압축 파일은 너무 커서 가져올 수 없습니다.",
  ],
  [
    "The archive contains duplicate paths.",
    "압축 파일에 같은 경로가 중복되어 있습니다.",
  ],
  [
    "This ZIP archive has inconsistent file metadata.",
    "이 ZIP 압축 파일의 파일 메타데이터가 서로 맞지 않습니다.",
  ],
  [
    "This ZIP archive has inconsistent file sizes.",
    "이 ZIP 압축 파일의 파일 크기가 서로 맞지 않습니다.",
  ],
  ["This ZIP archive is incomplete.", "이 ZIP 압축 파일이 완전하지 않습니다."],
  ["This file is not a valid ZIP archive.", "올바른 ZIP 압축 파일이 아닙니다."],
  [
    "A source can contain at most 100 skills per import.",
    "한 번에 가져올 때 원본 하나에는 Skill을 최대 100개까지 넣을 수 있습니다.",
  ],
  [
    "This directory contains multiple SKILL.md files with different casing.",
    "이 폴더에 대소문자가 다른 SKILL.md 파일이 여러 개 있습니다.",
  ],
  [
    "SKILL.md must have valid YAML frontmatter with a name and description.",
    "SKILL.md에는 이름과 설명이 들어 있는 올바른 YAML frontmatter가 있어야 합니다.",
  ],
  [
    "Slack integration not found for this project",
    "이 프로젝트에서 Slack 연동을 찾을 수 없습니다.",
  ],
  [
    "Failed to fetch channels. Please check your Slack connection and try again.",
    "채널을 가져오지 못했습니다. Slack 연결을 확인하고 다시 시도하세요.",
  ],
  [
    "Failed to disconnect Slack integration. Please try again.",
    "Slack 연동을 해제하지 못했습니다. 다시 시도하세요.",
  ],
  [
    "User email required to create a support thread.",
    "지원 대화를 만들려면 사용자 이메일이 필요합니다.",
  ],
  ["Organization not found.", "조직을 찾을 수 없습니다."],
  [
    "A trace deletion batch action is already in progress for this project.",
    "이 프로젝트에서 Trace 삭제 묶음 작업이 이미 진행 중입니다.",
  ],
  [
    "Select All action failed to process.",
    "전체 선택 작업을 처리하지 못했습니다.",
  ],
  ["Bulk Action action failed to process.", "일괄 작업을 처리하지 못했습니다."],
  [
    "Topic rule not found in this project.",
    "이 프로젝트에서 Topics 규칙을 찾을 수 없습니다.",
  ],
  [
    "Topics is not available for this project.",
    "이 프로젝트에서는 Topics를 쓸 수 없습니다.",
  ],
  ["Topics rule not found.", "Topics 규칙을 찾을 수 없습니다."],
  ["Facet not found.", "Facet을 찾을 수 없습니다."],
  ["Topic not found.", "Topic을 찾을 수 없습니다."],
  ["Analysis not found.", "분석을 찾을 수 없습니다."],
  [
    "Choose summary, embedding, and clustering models in the Topics model settings first.",
    "먼저 Topics 모델 설정에서 요약, 임베딩, 군집화에 쓸 모델을 고르세요.",
  ],
  [
    "A snapshot needs at least {0} summarized traces in this slice.",
    "스냅샷을 만들려면 이 구간에 요약된 Trace가 최소 {0}개 필요합니다.",
  ],
  ["Topics is not available.", "Topics를 쓸 수 없습니다."],
  [
    "Facet version not found in this project.",
    "이 프로젝트에서 Facet 버전을 찾을 수 없습니다.",
  ],
  ["Execution not found.", "실행 기록을 찾을 수 없습니다."],
  ["Map not found.", "지도를 찾을 수 없습니다."],
  ["Topic rule not found.", "Topics 규칙을 찾을 수 없습니다."],
  [
    "Manual runs can no longer be resumed. Start a snapshot instead.",
    "수동 실행은 더 이상 이어서 할 수 없습니다. 대신 스냅샷을 시작하세요.",
  ],
  [
    "Only failed or interrupted executions can be resumed.",
    "실패했거나 중단된 실행만 이어서 할 수 있습니다.",
  ],
  [
    "User is not a member of this project and this trace is not public",
    "이 프로젝트의 구성원이 아니고 이 Trace는 공개되어 있지 않습니다.",
  ],
  [
    'Header "{0}" is configured more than once.',
    '헤더 "{0}"이(가) 두 번 이상 설정되어 있습니다.',
  ],
  [
    'Header "{0}" value must be re-entered when changing the endpoint URL.',
    '엔드포인트 URL을 바꿀 때는 헤더 "{0}"의 값을 다시 입력해야 합니다.',
  ],
  [
    'Header "{0}" value is required when adding or renaming a header.',
    '헤더를 추가하거나 이름을 바꿀 때는 헤더 "{0}"의 값이 필요합니다.',
  ],
  [
    "Failed to decrypt web callout headers. Please update the web callout configuration.",
    "Web callout 헤더를 복호화하지 못했습니다. Web callout 설정을 다시 저장하세요.",
  ],
  [
    "At most {0} request headers can be configured.",
    "요청 헤더는 최대 {0}개까지 설정할 수 있습니다.",
  ],
  [
    'Header "{0}" name must be at most {1} bytes.',
    '헤더 "{0}"의 이름은 {1}바이트 이하여야 합니다.',
  ],
  [
    'Header "{0}" value must be at most {1} bytes.',
    '헤더 "{0}"의 값은 {1}바이트 이하여야 합니다.',
  ],
  [
    "Request headers must be at most {0} bytes total.",
    "요청 헤더는 모두 합쳐 {0}바이트 이하여야 합니다.",
  ],
  [
    'Header "{0}" has an invalid name.',
    '헤더 "{0}"의 이름이 올바르지 않습니다.',
  ],
  [
    'Header "{0}" cannot be configured manually.',
    '헤더 "{0}"은(는) 직접 설정할 수 없습니다.',
  ],
  [
    "Web callout endpoint not found",
    "Web callout 엔드포인트를 찾을 수 없습니다.",
  ],
  [
    "Only one web callout endpoint can be configured per project.",
    "프로젝트마다 Web callout 엔드포인트는 하나만 설정할 수 있습니다.",
  ],
  [
    "No enabled web callout is configured.",
    "켜져 있는 Web callout이 설정되어 있지 않습니다.",
  ],
  [
    "Web callout endpoint returned HTTP {0}.",
    "Web callout 엔드포인트가 HTTP {0}을(를) 반환했습니다.",
  ],
  [
    "Web callout timed out after 5 seconds.",
    "Web callout이 5초 안에 응답하지 않았습니다.",
  ],
  ["Web callout request failed.", "Web callout 요청에 실패했습니다."],
  [
    "Trace or session id is required.",
    "Trace ID 또는 Session ID가 필요합니다.",
  ],
  ["Trace not found in project.", "프로젝트에서 Trace를 찾을 수 없습니다."],
  [
    "Observation callouts require a trace id.",
    "Observation에 대한 callout에는 Trace ID가 필요합니다.",
  ],
  [
    "Observation not found in project.",
    "프로젝트에서 Observation을 찾을 수 없습니다.",
  ],
  [
    "Trace does not belong to the provided session.",
    "이 Trace는 전달된 Session에 속해 있지 않습니다.",
  ],
  ["Session not found in project.", "프로젝트에서 Session을 찾을 수 없습니다."],
  ["Unauthorized", "권한이 없습니다."],
  [
    "Observation IO field not found for the given trace/observation/startTime",
    "주어진 Trace, Observation, startTime에 해당하는 Observation 입출력 필드를 찾을 수 없습니다.",
  ],
  ["Comment not found", "의견을 찾을 수 없습니다."],
  ["Adding reaction failed.", "반응을 추가하지 못했습니다."],
  ["Reaction not found", "반응을 찾을 수 없습니다."],
  ["Removing reaction failed.", "반응을 제거하지 못했습니다."],
  ["Fetching reactions failed.", "반응을 가져오지 못했습니다."],
  [
    "No comment with this id in this project.",
    "이 프로젝트에 이 ID의 의견이 없습니다.",
  ],
  [
    "Comment author user id does not match provided user id",
    "의견 작성자의 사용자 ID가 전달된 사용자 ID와 일치하지 않습니다.",
  ],
  ["Widget not found", "위젯을 찾을 수 없습니다."],
  ["Media upload failed", "미디어를 올리지 못했습니다."],
  ["Model not found", "모델을 찾을 수 없습니다."],
  [
    "Invalid regex, needs to be Postgres syntax",
    "정규식이 올바르지 않습니다. Postgres 문법이어야 합니다.",
  ],
  [
    "Observation not found within authorized project",
    "권한이 있는 프로젝트에서 Observation을 찾을 수 없습니다.",
  ],
  [
    "No score config with this id in this project.",
    "이 프로젝트에 이 ID의 점수 설정이 없습니다.",
  ],
  [
    "Only categorical score configs can append categories.",
    "범주형 점수 설정에만 범주를 추가할 수 있습니다.",
  ],
  [
    "Cannot add a category to an archived score config.",
    "보관된 점수 설정에는 범주를 추가할 수 없습니다.",
  ],
  [
    "No score with id {0} in project {1} in Clickhouse",
    "ClickHouse의 프로젝트 {1}에 ID가 {0}인 점수가 없습니다.",
  ],
  [
    "ScoreDeleteQueue not initialized",
    "ScoreDeleteQueue가 초기화되지 않았습니다.",
  ],
  [
    "Either batchAction or scoreIds must be provided to delete scores.",
    "점수를 삭제하려면 batchAction 또는 scoreIds 중 하나가 필요합니다.",
  ],
  [
    "No trace with id {0} in project {1} in Clickhouse",
    "ClickHouse의 프로젝트 {1}에 ID가 {0}인 Trace가 없습니다.",
  ],
  [
    "No trace referencing session with id {0} in project {1} in Clickhouse",
    "ClickHouse의 프로젝트 {1}에 ID가 {0}인 Session을 참조하는 Trace가 없습니다.",
  ],
  [
    "No annotation score with id {0} in project {1} in Clickhouse",
    "ClickHouse의 프로젝트 {1}에 ID가 {0}인 사람 평가 점수가 없습니다.",
  ],
  [
    "No score config with id {0} in project {1}",
    "프로젝트 {1}에 ID가 {0}인 점수 설정이 없습니다.",
  ],
  [
    "Score does not comply with config schema. Please adjust or delete score.",
    "점수가 점수 설정의 형식에 맞지 않습니다. 점수를 고치거나 삭제하세요.",
  ],
  [
    "Existing scores cannot be edited in this project.",
    "이 프로젝트에서는 기존 점수를 수정할 수 없습니다.",
  ],
  ["Session not found in project", "프로젝트에서 Session을 찾을 수 없습니다."],
  [
    "Observation not found in session",
    "Session에서 Observation을 찾을 수 없습니다.",
  ],
  [
    "Table view preset with this name already exists. Please choose a different name.",
    "같은 이름의 테이블 보기 설정이 이미 있습니다. 다른 이름을 고르세요.",
  ],
  [
    "viewName is required for system presets",
    "시스템 설정에는 viewName이 필요합니다.",
  ],
  [
    "Batch deletion does not support comment filters. Remove the comment filter and try again.",
    "묶어서 삭제할 때는 의견 필터를 쓸 수 없습니다. 의견 필터를 빼고 다시 시도하세요.",
  ],
  [
    "Events-backed batch deletion is not available for this user on this instance.",
    "이 서버에서는 이 사용자에게 events 기반 묶어서 삭제를 쓸 수 없습니다.",
  ],
  [
    "Internal view is only available to eligible users.",
    "Internal view는 자격이 있는 사용자만 쓸 수 있습니다.",
  ],
  [
    "This feature preview requires Internal view or an existing feature grant.",
    "이 기능 미리보기에는 Internal view 또는 이미 받은 기능 사용 허가가 필요합니다.",
  ],
  [
    "Feature previews require {0} on self-hosted deployments.",
    "직접 설치한 서버에서 기능 미리보기를 쓰려면 {0}이(가) 필요합니다.",
  ],
  [
    "Cannot delete account. You are the last owner of one or more organizations. Please add another owner or delete the organizations first.",
    "계정을 삭제할 수 없습니다. 하나 이상의 조직에서 마지막 소유자입니다. 다른 소유자를 추가하거나 조직을 먼저 삭제하세요.",
  ],
  [
    "Invalid input, projectId is required",
    "입력이 올바르지 않습니다. projectId가 필요합니다.",
  ],
  ["Not found", "찾을 수 없습니다."],
  [
    "Invalid input, orgId is required",
    "입력이 올바르지 않습니다. orgId가 필요합니다.",
  ],
  ["User is not a member of this organization", "이 조직의 구성원이 아닙니다."],
  ["Invalid input, {0}", "입력이 올바르지 않습니다. {0}"],
  [
    "Invalid input, sessionId is required",
    "입력이 올바르지 않습니다. sessionId가 필요합니다.",
  ],
  [
    "User is not a member of this project and this session is not public",
    "이 프로젝트의 구성원이 아니고, 이 Session은 공개되어 있지 않습니다.",
  ],
  [
    "Invalid input, adminApiKey is required",
    "입력이 올바르지 않습니다. adminApiKey가 필요합니다.",
  ],
  [
    "Project not found in organization",
    "조직에서 프로젝트를 찾을 수 없습니다.",
  ],
  ["User is already a member of this {0}", "이미 이 {0}의 구성원입니다."],
  [
    "windowMs {0} does not correspond to a known MonitorWindow tier",
    "windowMs {0}은(는) 알려진 MonitorWindow 단계에 해당하지 않습니다.",
  ],
  [
    "View '{0}' is not supported in version '{1}'. Supported views for {2}: {3}",
    "'{1}' 버전에서는 '{0}' 보기를 지원하지 않습니다. {2}에서 지원하는 보기: {3}",
  ],
  [
    "Invalid filter column {0}. Must be one of {1} or start_time",
    "필터 열 {0}이(가) 올바르지 않습니다. {1} 또는 start_time 중 하나여야 합니다.",
  ],
  [
    "Invalid relationTable: {0}. Must be one of {1}",
    "relationTable이 올바르지 않습니다: {0}. {1} 중 하나여야 합니다.",
  ],
  ["Invalid aggregation: {0}", "집계 방식이 올바르지 않습니다: {0}"],
  [
    "timeDimension and entityDimension are mutually exclusive",
    "timeDimension과 entityDimension은 함께 쓸 수 없습니다.",
  ],
  [
    "entityDimension is only supported for v2 queries",
    "entityDimension은 v2 쿼리에서만 지원합니다.",
  ],
  [
    "Invalid relationTable for entity dimension {0}: {1}. Must be one of {2}",
    "엔터티 차원 {0}의 relationTable이 올바르지 않습니다: {1}. {2} 중 하나여야 합니다.",
  ],
  [
    "Invalid entity dimension: {0}. Must be one of {1}",
    "엔터티 차원이 올바르지 않습니다: {0}. {1} 중 하나여야 합니다.",
  ],
  [
    "Invalid entity dimension: {0}. Entity dimensions must be scalar view dimensions.",
    "엔터티 차원이 올바르지 않습니다: {0}. 엔터티 차원은 단일 값 보기 차원이어야 합니다.",
  ],
  [
    "Invalid dimension {0}. Must be one of {1}",
    "차원 {0}이(가) 올바르지 않습니다. {1} 중 하나여야 합니다.",
  ],
  [
    "Invalid metric {0}. Must be one of {1}",
    "지표 {0}이(가) 올바르지 않습니다. {1} 중 하나여야 합니다.",
  ],
  [
    'Aggregation "{0}" is not valid for measure "{1}" (type: {2}). Valid aggregations: {3}',
    '집계 방식 "{0}"은(는) 측정값 "{1}"(종류: {2})에 쓸 수 없습니다. 쓸 수 있는 집계 방식: {3}',
  ],
  [
    "Field '{0}' cannot be used as a filter.",
    "'{0}' 필드는 필터로 쓸 수 없습니다.",
  ],
  [
    "Invalid query dimension '{0}': Unsupported dimension type '{1}'.",
    "쿼리 차원 '{0}'이(가) 올바르지 않습니다. 지원하지 않는 차원 종류 '{1}'입니다.",
  ],
  [
    "Invalid filter for field '{0}': Filter type '{1}' is not supported for dimension type '{2}'. Expected {3}.",
    "필드 '{0}'의 필터가 올바르지 않습니다. 필터 종류 '{1}'은(는) 차원 종류 '{2}'에서 지원하지 않습니다. 필요한 종류: {3}.",
  ],
  [
    "Invalid filter for field '{0}': arrayOptions type requires an array of values, not '{1}'.",
    "필드 '{0}'의 필터가 올바르지 않습니다. arrayOptions 종류에는 '{1}'이(가) 아니라 값의 배열이 필요합니다.",
  ],
  [
    "Invalid filter for field '{0}': Filter type '{1}' is not supported for time dimension '{2}'. Expected {3}.",
    "필드 '{0}'의 필터가 올바르지 않습니다. 필터 종류 '{1}'은(는) 시간 차원 '{2}'에서 지원하지 않습니다. 필요한 종류: {3}.",
  ],
  [
    'Invalid filter for field \'metadata\': Metadata filters require type \'stringObject\' with a \'key\' property, not \'{0}\'. Example: {"column": "metadata", "type": "stringObject", "key": "environment", "operator": "=", "value": "production"}',
    '필드 \'metadata\'의 필터가 올바르지 않습니다. 덧붙인 정보 필터에는 \'{0}\'이(가) 아니라 \'key\' 속성이 있는 \'stringObject\' 종류가 필요합니다. 예: {"column": "metadata", "type": "stringObject", "key": "environment", "operator": "=", "value": "production"}',
  ],
  [
    'Invalid filter for field \'metadata\': stringObject type requires a \'key\' property to specify which metadata field to filter on. Example: {"column": "metadata", "type": "stringObject", "key": "environment", "operator": "=", "value": "production"}',
    '필드 \'metadata\'의 필터가 올바르지 않습니다. stringObject 종류에는 필터할 덧붙인 정보 필드를 지정하는 \'key\' 속성이 필요합니다. 예: {"column": "metadata", "type": "stringObject", "key": "environment", "operator": "=", "value": "production"}',
  ],
  [
    "Invalid filter for field 'metadata': stringObject type requires a string value, not '{0}'.",
    "필드 'metadata'의 필터가 올바르지 않습니다. stringObject 종류에는 '{0}'이(가) 아니라 문자열 값이 필요합니다.",
  ],
  [
    "Invalid filter column {0}. Must be one of {1} or {2}",
    "필터 열 {0}이(가) 올바르지 않습니다. {1} 또는 {2} 중 하나여야 합니다.",
  ],
  [
    "Only one pairExpand dimension is supported per query. Found: {0}",
    "쿼리마다 pairExpand 차원은 하나만 지원합니다. 찾은 것: {0}",
  ],
  [
    "Invalid time granularity: {0}. Must be one of minute, hour, day, week, month",
    "시간 단위가 올바르지 않습니다: {0}. minute, hour, day, week, month 중 하나여야 합니다.",
  ],
  [
    "Invalid orderBy field: {0}. Must be one of the dimension or metric fields.",
    "orderBy 필드가 올바르지 않습니다: {0}. 차원 또는 지표 필드 중 하나여야 합니다.",
  ],
  ["Invalid query: {0}", "쿼리가 올바르지 않습니다: {0}"],
  [
    "Role assignment owner must belong to its tenant",
    "역할 부여의 소유자는 같은 테넌트에 속해야 합니다.",
  ],
  ["Unknown system role", "알 수 없는 시스템 역할입니다."],
  [
    "Invalid JSON in filter parameter",
    "filter 파라미터의 JSON이 올바르지 않습니다.",
  ],
  ["Agent conversation not found", "에이전트 대화를 찾을 수 없습니다."],
  [
    "This approval is no longer pending. Reload the conversation.",
    "이 승인 요청은 더 이상 대기 중이 아닙니다. 대화를 다시 불러오세요.",
  ],
  [
    "This approval was already decided. Reload the conversation.",
    "이 승인 요청은 이미 결정되었습니다. 대화를 다시 불러오세요.",
  ],
  ["The approval request expired.", "승인 요청이 만료되었습니다."],
  ["Unknown event type: {0}", "알 수 없는 이벤트 종류입니다: {0}"],
  [
    "The role's trust policy does not require the external ID. Add the sts:ExternalId condition shown in the setup instructions.",
    "역할의 신뢰 정책이 외부 ID를 요구하지 않습니다. 설정 안내에 나온 sts:ExternalId 조건을 추가하세요.",
  ],
  ["protocol-not-allowed", "protocol-not-allowed"],
  ["https-required", "https-required"],
  [
    "The role must be in the {0} AWS partition",
    "역할은 {0} AWS 파티션에 있어야 합니다.",
  ],
  ["Missing project ID", "프로젝트 ID가 없습니다."],
  [
    "The configId you provided does not match a valid config in this project",
    "입력한 configId가 이 프로젝트의 올바른 설정과 맞지 않습니다.",
  ],
  [
    "Ingested score value type not valid against provided data type. Provide numeric values for numeric and boolean scores, string values for categorical scores, and string values of 1-500 characters for text scores.",
    "올려 보낸 점수의 값 종류가 지정한 데이터 종류와 맞지 않습니다. 숫자 점수와 불리언 점수에는 숫자 값을, 범주 점수에는 문자열 값을, 텍스트 점수에는 1~500자의 문자열 값을 넣으세요.",
  ],
  [
    "CORRECTION scores cannot be associated with sessions. Please associate with a trace or observation instead.",
    "CORRECTION 점수는 Session에 연결할 수 없습니다. Trace나 Observation에 연결하세요.",
  ],
  [
    "CORRECTION scores cannot be associated with dataset runs. Please associate with a trace or observation instead.",
    "CORRECTION 점수는 평가 실행에 연결할 수 없습니다. Trace나 Observation에 연결하세요.",
  ],
  [
    "Data type mismatch based on config: expected {0}, got {1}",
    "설정과 데이터 종류가 맞지 않습니다. 기대한 값은 {0}, 받은 값은 {1}입니다.",
  ],
  [
    "Config is archived and cannot be used to create new scores. Please restore the config first.",
    "설정이 보관되어 있어 새 점수를 만드는 데 쓸 수 없습니다. 먼저 설정을 복원하세요.",
  ],
  [
    "Name mismatch based on config: expected {0}, got {1}",
    "설정과 이름이 맞지 않습니다. 기대한 값은 {0}, 받은 값은 {1}입니다.",
  ],
  [
    "Ingested score body not valid against provided config: {0}",
    "올려 보낸 점수 본문이 지정한 설정과 맞지 않습니다: {0}",
  ],
  [
    "Tool result references unknown tool call id: {0}",
    "도구 결과가 알 수 없는 도구 호출 ID를 가리킵니다: {0}",
  ],
  [
    "Langfuse credentials are only supported for Amazon Bedrock, Anthropic, OpenAI, and Vertex AI",
    "Langfuse 자격 증명은 Amazon Bedrock, Anthropic, OpenAI, Vertex AI에서만 쓸 수 있습니다.",
  ],
  [
    "TypeSafe decision models cannot generate text; use a decision-model evaluator",
    "TypeSafe 결정 모델은 텍스트를 만들 수 없습니다. 결정 모델 평가자를 쓰세요.",
  ],
  [
    "Remote media downloads are not supported on the Langfuse server; use provider-supported URLs or inline data instead",
    "Langfuse 서버에서는 원격 미디어 내려받기를 지원하지 않습니다. 제공자가 지원하는 URL이나 인라인 데이터를 쓰세요.",
  ],
  [
    "The interpolated prompt contains {0}, but the selected model does not support {1}",
    "채워 넣은 Prompt에 {0}이(가) 들어 있지만, 선택한 모델은 {1}을(를) 지원하지 않습니다.",
  ],
  [
    'Tool "{0}" must not define execute; LLM text calls only accept tool definitions',
    '도구 "{0}"은(는) execute를 정의하면 안 됩니다. LLM 텍스트 호출은 도구 정의만 받습니다.',
  ],
  ["Unsupported LLM adapter: {0}", "지원하지 않는 LLM 어댑터입니다: {0}"],
  [
    "Unsupported {0} provider options: {1}",
    "지원하지 않는 {0} 제공자 옵션입니다: {1}",
  ],
  [
    "Media asset {0} does not match the referenced media type",
    "미디어 {0}이(가) 참조한 미디어 종류와 맞지 않습니다.",
  ],
  [
    "Media asset {0} was not found in this project",
    "이 프로젝트에서 미디어 {0}을(를) 찾을 수 없습니다.",
  ],
  [
    "Media asset {0} could not be loaded for inline model input",
    "미디어 {0}을(를) 인라인 모델 입력으로 불러올 수 없습니다.",
  ],
  ["invalid-syntax", "invalid-syntax"],
  ["url-credentials-not-allowed", "url-credentials-not-allowed"],
  ["invalid-encoding", "invalid-encoding"],
  ["dns-lookup-failed", "dns-lookup-failed"],
  ["blocked-hostname", "blocked-hostname"],
  ["blocked-ip", "blocked-ip"],
  ["host-not-allowed", "host-not-allowed"],
  [
    "Unsupported Prisma filter: {0} ({1})",
    "지원하지 않는 Prisma 필터입니다: {0} ({1})",
  ],
  [
    "Empty value is not allowed for metadata '{0}' filters. Use the 'is set' / 'is not set' operators to filter on key presence.",
    "덧붙인 정보 '{0}' 필터에는 빈 값을 쓸 수 없습니다. 키가 있는지 필터하려면 'is set' / 'is not set' 연산자를 쓰세요.",
  ],
  [
    "Unsupported events filter option column: {0}",
    "지원하지 않는 events 필터 옵션 열입니다: {0}",
  ],
  [
    "Event comment filters must be resolved before building the ClickHouse row selection.",
    "이벤트 의견 필터는 ClickHouse 행 선택을 만들기 전에 처리되어야 합니다.",
  ],
  [
    "Invalid filter type '{0}' for legacy score column '{1}'. Expected one of 'categoryOptions', 'numberObject', or 'booleanObject'.",
    "옛 점수 열 '{1}'의 필터 종류 '{0}'이(가) 올바르지 않습니다. 'categoryOptions', 'numberObject', 'booleanObject' 중 하나여야 합니다.",
  ],
  [
    "Invalid filter type '{0}' for column '{1}'. Expected filter type '{2}'.",
    "열 '{1}'의 필터 종류 '{0}'이(가) 올바르지 않습니다. 필요한 필터 종류는 '{2}'입니다.",
  ],
  [
    "Dataset item references unknown media: {0}",
    "데이터셋 항목이 알 수 없는 미디어를 가리킵니다: {0}",
  ],
  [
    "Media asset {0} already has a completed upload",
    "미디어 {0}은(는) 이미 업로드가 끝났습니다.",
  ],
  [
    "Dataset(s) not found for project {0}: {1}. `datasetId` must be a dataset id, not a dataset name; if you have a name, list datasets to resolve it to an id first.",
    "프로젝트 {0}에서 데이터셋을 찾을 수 없습니다: {1}. \\`datasetId\\`에는 데이터셋 이름이 아니라 데이터셋 ID를 넣어야 합니다. 이름만 알면 데이터셋 목록에서 먼저 ID를 찾으세요.",
  ],
  [
    "Dataset {0} not found for project {1}",
    "프로젝트 {1}에서 데이터셋 {0}을(를) 찾을 수 없습니다.",
  ],
  [
    "Dataset item id {0} already exists in another dataset (id {1}) in this project; item ids are unique per project across datasets. Use a different id or target dataset {2}.",
    "데이터셋 항목 ID {0}은(는) 이 프로젝트의 다른 데이터셋(ID {1})에 이미 있습니다. 항목 ID는 데이터셋과 관계없이 프로젝트 안에서 하나뿐이어야 합니다. 다른 ID를 쓰거나 데이터셋 {2}을(를) 대상으로 지정하세요.",
  ],
  [
    "Dataset item validation failed: {0}",
    "데이터셋 항목 검증에 실패했습니다: {0}",
  ],
  [
    "Dataset item with id {0} not found for project {1}",
    "프로젝트 {1}에서 ID가 {0}인 데이터셋 항목을 찾을 수 없습니다.",
  ],
  [
    "Column {0} does not match a UI / CH table mapping.",
    "열 {0}이(가) UI / CH 테이블 매핑과 맞지 않습니다.",
  ],
  [
    "Invalid filter '{0}' '{1}' for column '{2}'.",
    "열 '{2}'의 필터 '{0}' '{1}'이(가) 올바르지 않습니다.",
  ],
  ["Search text must not be empty.", "검색어를 비워 둘 수 없습니다."],
  ["Unknown search scope {0}.", "알 수 없는 검색 범위입니다: {0}."],
  [
    "Observation with id {0} not found",
    "ID가 {0}인 Observation을 찾을 수 없습니다.",
  ],
  [
    "Input/output filters require at least one `matches` or `=` operator.",
    "입력/출력 필터에는 `matches` 또는 `=` 연산자가 하나 이상 필요합니다.",
  ],
  [
    "Score config not found within authorized project",
    "권한이 있는 프로젝트에서 점수 설정을 찾을 수 없습니다.",
  ],
  [
    "This widget uses v2-only fields, but the current deployment only supports legacy widget queries",
    "이 위젯은 v2 전용 필드를 쓰지만, 현재 서버는 옛 위젯 쿼리만 지원합니다.",
  ],
  [
    "Dimensions not available for widgets: {0}",
    "위젯에서 쓸 수 없는 차원입니다: {0}",
  ],
  [
    "Dashboard {0} not found in project {1}",
    "프로젝트 {1}에서 대시보드 {0}을(를) 찾을 수 없습니다.",
  ],
  [
    "Cannot delete widget because it is still used in the following dashboards: {0}. Please remove the widget from these dashboards first.",
    "위젯이 아래 대시보드에서 아직 쓰이고 있어 삭제할 수 없습니다: {0}. 먼저 이 대시보드에서 위젯을 빼세요.",
  ],
  [
    "Widget {0} not found in project {1}",
    "프로젝트 {1}에서 위젯 {0}을(를) 찾을 수 없습니다.",
  ],
  ["Source widget {0} not found", "원본 위젯을 찾을 수 없습니다: {0}"],
  [
    "API key for provider {0} in project {1} not found",
    "프로젝트 {1}에서 제공자 {0}의 API 키를 찾을 수 없습니다.",
  ],
  ["Maximum nesting depth exceeded ({0})", "중첩 깊이를 넘었습니다({0})."],
  [
    "Circular dependency detected involving prompt '{0}' version {1}",
    "Prompt '{0}' 버전 {1}과(와) 관련된 순환 의존이 발견되었습니다.",
  ],
  [
    "Prompt dependency not found: {0}",
    "Prompt 의존 대상을 찾을 수 없습니다: {0}",
  ],
  [
    "Prompt dependency is not a text prompt: {0}",
    "Prompt 의존 대상이 텍스트 Prompt가 아닙니다: {0}",
  ],
  [
    "Prompt dependency is malformed: {0}",
    "Prompt 의존 정보가 올바르지 않습니다: {0}",
  ],
  [
    "Saved table view preset not found for table {0} in project {1}",
    "프로젝트 {1}에서 테이블 {0}의 저장한 보기를 찾을 수 없습니다.",
  ],
  [
    "Saved table view preset not found for id {0} in project {1}",
    "프로젝트 {1}에서 ID가 {0}인 저장한 보기를 찾을 수 없습니다.",
  ],
  [
    "Permalinks are not supported for preset {0}",
    "보기 {0}은(는) 고유 링크를 지원하지 않습니다.",
  ],
  [
    "Permalinks are not supported for table {0}",
    "테이블 {0}은(는) 고유 링크를 지원하지 않습니다.",
  ],
  [
    "Comment filter matches {0} {1} (limit: {2}). Please add additional filters to narrow your search.",
    "의견 필터에 해당하는 {1}이(가) {0}개입니다(한도: {2}). 필터를 더 추가해 검색 범위를 좁히세요.",
  ],
  [
    "Invalid filter type 'null' for column '{0}'. Expected filter type 'stringObject'.",
    "열 '{0}'의 필터 종류 'null'이(가) 올바르지 않습니다. 필요한 필터 종류는 'stringObject'입니다.",
  ],
  [
    "This request ID already belongs to a different Topics request.",
    "이 요청 ID는 이미 다른 Topics 요청에 쓰이고 있습니다.",
  ],
  [
    "A user is required to run Topics manually.",
    "Topics를 직접 실행하려면 사용자가 필요합니다.",
  ],
  [
    "LLM connection not found in this project.",
    "이 프로젝트에서 LLM 연결을 찾을 수 없습니다.",
  ],
  [
    "Choose a summary, embedding, and clustering model while automatic processing is on, or turn it off first.",
    "자동 처리를 켠 동안에는 요약, 임베딩, 클러스터링 모델을 모두 고르세요. 아니면 먼저 자동 처리를 끄세요.",
  ],
  [
    "The embedding model and dimensions cannot change after summaries were embedded; existing vectors could no longer be clustered together.",
    "요약을 임베딩한 뒤에는 임베딩 모델과 차원을 바꿀 수 없습니다. 기존 벡터를 더는 함께 클러스터링할 수 없게 됩니다.",
  ],
  [
    "Choose a summary, embedding, and clustering model in Configure Topics before turning on automatic processing.",
    "자동 처리를 켜기 전에 Topics 설정에서 요약, 임베딩, 클러스터링 모델을 고르세요.",
  ],
  ["The test call failed for {0}", "시험 호출에 실패했습니다: {0}"],
  [
    "Facet not found in this project.",
    "이 프로젝트에서 Facet을 찾을 수 없습니다.",
  ],
  ["Built-in facets cannot be changed.", "기본 제공 Facet은 바꿀 수 없습니다."],
  ["Select facets from this project.", "이 프로젝트의 Facet을 고르세요."],
  [
    "A project can have at most {0} Topics rules.",
    "프로젝트에는 Topics 규칙을 최대 {0}개까지 둘 수 있습니다.",
  ],
  [
    "Turn on live updates to refresh this map.",
    "이 맵을 새로 고치려면 실시간 업데이트를 켜세요.",
  ],
  [
    "Turn on automatic processing to refresh this map.",
    "이 맵을 새로 고치려면 자동 처리를 켜세요.",
  ],
  [
    "This map's first topics are still being built.",
    "이 맵의 첫 토픽을 아직 만들고 있습니다.",
  ],
  [
    "This map is already being refreshed.",
    "이 맵은 이미 새로 고치는 중입니다.",
  ],
  [
    "This map has no questions to refresh.",
    "이 맵에는 새로 고칠 질문이 없습니다.",
  ],
  [
    "This map was refreshed less than 15 minutes ago.",
    "이 맵은 15분이 지나기 전에 이미 새로 고쳤습니다.",
  ],
  [
    "Choose the facets for the Topics rule.",
    "Topics 규칙에 쓸 Facet을 고르세요.",
  ],
  [
    "Built-in facet {0} was not created.",
    "기본 제공 Facet {0}이(가) 만들어지지 않았습니다.",
  ],
  [
    "Choose the Topics rule whose sample rate changes.",
    "샘플 비율을 바꿀 Topics 규칙을 고르세요.",
  ],
  [
    "Save the Topics setup in Configure Topics first.",
    "먼저 Topics 설정에서 Topics 설정을 저장하세요.",
  ],
  [
    "Topic filters cover at most 93 days. Pick a shorter time range.",
    "토픽 필터는 최대 93일까지만 볼 수 있습니다. 더 짧은 기간을 고르세요.",
  ],
  ["Topic filters are not available.", "토픽 필터를 쓸 수 없습니다."],
  ["port-not-allowed", "port-not-allowed"],
  ["Invalid JSON in {0} parameter", "{0} 파라미터의 JSON이 올바르지 않습니다."],
  [
    "Internal error. Please check error logs in your self-hosted deployment.",
    "내부 오류입니다. 직접 설치한 서버의 오류 기록을 확인하세요.",
  ],
  [
    "Internal error. We have been notified and are working on it.",
    "내부 오류입니다. 문제를 전달받아 고치고 있습니다.",
  ],
  ["An internal error occurred", "내부 오류가 생겼습니다"],
  [
    "Code eval dispatcher is not configured",
    "코드 평가 실행기가 설정되지 않았습니다",
  ],
  [
    "Evaluator identity missing for job {0}",
    "작업 {0}에 평가자 정보가 없습니다",
  ],
  [
    "Decision-model questions are invalid: {0}",
    "Decision-model 질문이 올바르지 않습니다: {0}",
  ],
  [
    "Decision-model connection is missing its secret key",
    "Decision-model 연결에 비밀 키가 없습니다",
  ],
  [
    "Decision-model connection secrets could not be decrypted",
    "Decision-model 연결의 비밀 값을 풀지 못했습니다",
  ],
  [
    "Observation not found, retrying later",
    "Observation을 찾지 못해 나중에 다시 시도합니다",
  ],
  [
    "Output definition not found or invalid in evaluation template",
    "평가 틀에 출력 정의가 없거나 올바르지 않습니다",
  ],
  [
    "Observation {0} for trace {1} not found. Please ensure the mapped data exists and consider extending the job delay.",
    "Trace {1}에서 Observation {0}을 찾을 수 없습니다. 연결한 자료가 있는지 확인하고, 작업을 시작하기 전 기다리는 시간을 늘려 보세요.",
  ],
  [
    "Evaluator template is incomplete for {0} execution",
    "{0} 실행에 필요한 평가자 틀 내용이 모자랍니다",
  ],
  ["Facets cannot run as evaluators", "Facet은 평가자로 실행할 수 없습니다"],
  [
    "Langfuse in-app experiments require prompt and model configurations in dataset run metadata",
    "Langfuse 안에서 돌리는 평가 실행에는 덧붙인 정보에 Prompt와 모델 설정이 있어야 합니다",
  ],
  ["Prompt {0} has invalid format", "Prompt {0}의 형식이 올바르지 않습니다"],
  [
    "Your prompt contains tool definitions - tool calls are not compatible with structured output",
    "Prompt에 도구 정의가 있습니다. 도구 호출은 구조화된 출력과 함께 쓸 수 없습니다",
  ],
  [
    "API key for provider {0} not found",
    "{0} 제공자의 API 키를 찾을 수 없습니다",
  ],
  [
    "Topics processing is not enabled for this project.",
    "이 프로젝트에서는 Topics 처리가 꺼져 있습니다.",
  ],
  ["Prompt {0} not found", "Prompt {0}을(를) 찾을 수 없습니다"],
];
