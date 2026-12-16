import type { ReactNode } from "react";

import { Label, Switch } from "@seoul-moment/ui";

interface PolicySwitchProps {
  id: string;
  label: string;
  description: ReactNode;
  checked: boolean;
  onChange(checked: boolean): void;
}

export function PolicySwitch({
  id,
  label,
  description,
  checked,
  onChange,
}: PolicySwitchProps) {
  return (
    <div className="flex items-start justify-between gap-6">
      <div>
        <Label htmlFor={id}>{label}</Label>
        <p className="mt-1 text-xs text-gray-500" id={`${id}-description`}>
          {description}
        </p>
      </div>
      <Switch
        aria-describedby={`${id}-description`}
        checked={checked}
        // 공용 Switch 의 bg-primary·bg-input 토큰이 어드민 테마에 없어 트랙 색을 직접 준다
        className="data-[state=checked]:bg-gray-900 data-[state=unchecked]:bg-gray-300"
        id={id}
        onCheckedChange={onChange}
      />
    </div>
  );
}
