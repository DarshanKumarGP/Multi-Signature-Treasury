"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

interface PolicyEditorProps {
  policy: string;
  onUpdatePolicy: (newPolicy: string) => void;
}

export function PolicyEditor({ policy, onUpdatePolicy }: PolicyEditorProps) {
  const [currentPolicy, setCurrentPolicy] = useState(policy);
  const [isEditing, setIsEditing] = useState(false);

  const handleSave = () => {
    onUpdatePolicy(currentPolicy);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setCurrentPolicy(policy);
    setIsEditing(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Treasury Policy</CardTitle>
        <CardDescription>Rules for proposal approvals.</CardDescription>
      </CardHeader>
      <CardContent>
        <Textarea 
          value={currentPolicy}
          onChange={(e) => setCurrentPolicy(e.target.value)}
          readOnly={!isEditing}
          className="min-h-[200px] text-xs font-mono"
        />
      </CardContent>
      <CardFooter className="flex justify-end gap-2">
        {isEditing ? (
          <>
            <Button variant="ghost" onClick={handleCancel}>Cancel</Button>
            <Button onClick={handleSave}>Save Policy</Button>
          </>
        ) : (
          <Button variant="secondary" onClick={() => setIsEditing(true)}>Edit Policy</Button>
        )}
      </CardFooter>
    </Card>
  );
}
