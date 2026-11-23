"use client";

import { RotateCcw } from "lucide-react";
import { Button } from "./button";

export function ErrorState({ onRetry }: { onRetry?: () => void }) { return <div className="grid justify-items-center gap-3 rounded-xl border border-danger/30 bg-danger/5 p-8 text-center"><p className="text-danger">Something went wrong. Please try again.</p>{onRetry && <Button variant="outline" onClick={onRetry}><RotateCcw className="size-4" />Retry</Button>}</div>; }
