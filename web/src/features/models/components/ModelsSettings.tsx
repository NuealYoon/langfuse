import Header from "@/src/components/layouts/header";
import { ConnectedModelDefinitionsTable } from "@/src/features/models/ModelDefinitionsTable/ConnectedModelDefinitionsTable";

export function ModelsSettings(props: { projectId: string }) {
  return (
    <>
      <Header title="모델 정의" />
      <p className="mb-2 text-sm">
        LLM 모델의 가격 정보를 담는 설정입니다. 입력 Token과 출력 Token의 단가를
        정해 두면 Langfuse가 Token 사용량으로 generation의 비용을 자동으로
        계산합니다.
      </p>
      <ConnectedModelDefinitionsTable projectId={props.projectId} />
    </>
  );
}
