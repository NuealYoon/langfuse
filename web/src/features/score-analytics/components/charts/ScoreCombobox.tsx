/* eslint-disable @repo/no-style-props */
import { useMemo } from "react";
import {
  Combobox,
  type ComboboxOptionGroup,
} from "@/src/components/ui/Combobox";
import { Button } from "@/src/components/ui/button";
import { X } from "@langfuse/icons";

export interface ScoreOption {
  value: string; // "name-dataType-source"
  name: string;
  dataType: string; // "NUMERIC" | "BOOLEAN" | "CATEGORICAL"
  source: string;
}

interface ScoreComboboxProps {
  value?: string;
  onChange: (value: string | undefined) => void;
  options: ScoreOption[];
  placeholder?: string;
  filterByDataType?: string | string[];
  disabled?: boolean;
  className?: string;
}

export function ScoreCombobox({
  value,
  onChange,
  options,
  placeholder = "점수 고르기",
  filterByDataType,
  disabled = false,
  className,
}: ScoreComboboxProps) {
  // 1. Filter options by dataType
  const filteredOptions = useMemo(() => {
    if (!filterByDataType) return options;

    return options.filter((opt) => {
      if (Array.isArray(filterByDataType)) {
        return filterByDataType.includes(opt.dataType);
      }
      return opt.dataType === filterByDataType;
    });
  }, [options, filterByDataType]);

  // 2. Group by dataType
  const groupedOptions: ComboboxOptionGroup<string>[] = useMemo(() => {
    const grouped = filteredOptions.reduce(
      (acc, opt) => {
        if (!acc[opt.dataType]) acc[opt.dataType] = [];
        acc[opt.dataType].push(opt);
        return acc;
      },
      {} as Record<string, ScoreOption[]>,
    );

    const typeLabels: Record<string, string> = {
      BOOLEAN: "참 · 거짓",
      CATEGORICAL: "분류",
      NUMERIC: "숫자",
    };
    const typeOrder = ["BOOLEAN", "CATEGORICAL", "NUMERIC"];

    return typeOrder
      .filter((type) => grouped[type]?.length > 0)
      .map((type) => ({
        heading: typeLabels[type],
        options: grouped[type].map((opt) => ({
          value: opt.value,
          label: `${opt.name} • ${opt.source}`,
        })),
      }));
  }, [filteredOptions]);

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(undefined);
  };

  const handleValueChange = (newValue: string) => {
    onChange(newValue);
  };

  return (
    <div className="flex items-center gap-2">
      <Combobox
        value={value ?? ""}
        onValueChange={handleValueChange}
        options={groupedOptions}
        placeholder={placeholder}
        searchPlaceholder="점수 찾기..."
        emptyText="점수가 없습니다."
        disabled={disabled}
        className={className}
      />

      {value && !disabled && (
        <Button
          variant="ghost"
          size="icon"
          onClick={handleClear}
          title="고른 것 지우기"
          className="h-6 w-6 shrink-0"
        >
          <X size="base" color="default" />
        </Button>
      )}
    </div>
  );
}
