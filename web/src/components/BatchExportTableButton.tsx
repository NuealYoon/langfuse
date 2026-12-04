/* eslint-disable @repo/no-abstracted-overlay-trigger */
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/src/components/ui/dropdown-menu";
import { Button } from "@/src/components/ui/button";
import { Spinner } from "@/src/components/design-system/Spinner/Spinner";
import { Download, Info } from "@langfuse/icons";
import {
  type BatchExportTableName,
  exportOptions,
  type BatchExportFileFormat,
  type OrderByState,
  BatchTableNames,
} from "@langfuse/shared";
import React from "react";
import { api } from "@/src/utils/api";
import { showSuccessToast } from "@/src/features/notifications/showSuccessToast";

export type BatchExportTableButtonProps = {
  projectId: string;
  tableName: BatchExportTableName;
  orderByState: OrderByState;
  filterState: any;
  searchQuery?: any;
  searchType?: any;
  disabledReason?: string;
};

export const BatchExportTableButton: React.FC<BatchExportTableButtonProps> = (
  props,
) => {
  const [isExporting, setIsExporting] = React.useState(false);
  const createExport = api.batchExport.create.useMutation({
    onSettled: () => {
      setIsExporting(false);
    },
    onSuccess: () => {
      showSuccessToast({
        operation: "export.queue",
        title: "내보내기를 목록에 넣었습니다",
        description: "내보낼 파일이 준비되면 이메일로 알려 드립니다.",
        duration: 10000,
        link: {
          href: `/project/${props.projectId}/settings/exports`,
          text: "내보낸 파일 보기",
        },
      });
    },
  });
  const handleExport = async (format: BatchExportFileFormat) => {
    setIsExporting(true);
    await createExport.mutateAsync({
      projectId: props.projectId,
      name: `${new Date().toISOString()} - ${props.tableName} as ${format}`,
      format,
      query: {
        tableName: props.tableName,
        filter: props.filterState,
        searchQuery: props.searchQuery || undefined,
        searchType: props.searchType || undefined,
        orderBy: props.orderByState,
      },
    });
  };

  const getWarningMessage = () => {
    switch (props.tableName) {
      case BatchTableNames.Traces:
        return "참고: Trace를 내보낼 때는 Observation 열(수준, Token, 비용, 걸린 시간)과 의견에 건 필터를 쓰지 않습니다. 생각보다 많은 자료가 나올 수 있습니다.";
      case BatchTableNames.Observations:
        return "참고: Observation을 내보낼 때는 Trace 열(Trace 이름, Trace 태그, 사용자 ID, Trace 환경)과 의견에 건 필터를 쓰지 않습니다. 생각보다 많은 자료가 나올 수 있습니다.";
      case BatchTableNames.Events:
        return "참고: 이벤트를 내보낼 때는 의견에 건 필터를 쓰지 않습니다. 생각보다 많은 자료가 나올 수 있습니다.";
      case BatchTableNames.Sessions:
        return "참고: Session을 내보낼 때는 의견에 건 필터를 쓰지 않습니다. 생각보다 많은 자료가 나올 수 있습니다.";
      case BatchTableNames.AuditLogs:
        return "참고: 감사 기록을 내보낼 때는 필터를 쓰지 않습니다. 이 프로젝트의 감사 기록을 모두 내보냅니다.";
      default:
        // Note: for Scores, DatasetRunItems, DatasetItems, filters should work as expected
        return null;
    }
  };

  const warningMessage = getWarningMessage();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          title="내보내기"
          className="hidden md:inline-flex"
        >
          {isExporting ? (
            <Spinner size="sm" />
          ) : (
            <Download size="base" color="default" />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuPortal>
        <DropdownMenuContent className="w-80">
          <DropdownMenuLabel>내보내기</DropdownMenuLabel>
          {warningMessage && (
            <div className="text-muted-foreground px-2 py-1.5 text-xs">
              <div className="flex items-start gap-1.5">
                <Info size="base" __rawClassName="mt-0.5" />
                <span>{warningMessage}</span>
              </div>
            </div>
          )}
          <DropdownMenuSeparator />
          {props.disabledReason ? (
            <div className="text-muted-foreground px-2 py-1.5 text-sm">
              {props.disabledReason}
            </div>
          ) : (
            Object.entries(exportOptions).map(([key, options]) => (
              <DropdownMenuItem
                key={key}
                className="capitalize"
                onClick={() => handleExport(key as BatchExportFileFormat)}
              >
                {options.label} 파일로 내보내기
              </DropdownMenuItem>
            ))
          )}
        </DropdownMenuContent>
      </DropdownMenuPortal>
    </DropdownMenu>
  );
};
