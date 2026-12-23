"use client";

import { useState } from "react";
import { BrakeView } from "@/components/brake/brake-view";
import type { Component } from "@/generated/prisma/enums";
import { ComponentList } from "./component-list";

export function Workspace() {
  const [selected, setSelected] = useState<Component>("PAD_PIN");

  return (
    <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
      <div className="min-h-0 flex-1">
        <BrakeView selected={selected} onSelect={setSelected} />
      </div>
      <div className="max-h-[45%] overflow-y-auto border-t border-line px-4 py-3 lg:max-h-none lg:w-96 lg:border-t-0 lg:border-l">
        <ComponentList selected={selected} onSelect={setSelected} />
      </div>
    </div>
  );
}
