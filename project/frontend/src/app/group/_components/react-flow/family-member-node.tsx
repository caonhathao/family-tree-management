import React from "react";
import Image from "next/image";
import { ITreeMember } from "@/types/tree.types";
import { Handle, Position } from "@xyflow/react";
import { mockDb } from "@/mocks/wireframe/db";

interface FamilyMemberNodeProps {
  id: string;
  data: ITreeMember & {
    placeholder?: boolean;
    showHidden?: boolean;
    relationshipLabel?: string | null;
    isPinned?: boolean;
    highlighted?: boolean;
  };
}

class HandleBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export const FamilyMemberNode = ({ data }: FamilyMemberNodeProps) => {
  const showHidden = Boolean(data.showHidden);
  const isPlaceholder = Boolean(data.placeholder) && !showHidden;

  const displayName = isPlaceholder
    ? "Chưa rõ"
    : data.placeholder && showHidden
      ? data.fullName
      : data.fullName;

  const nameParts = (isPlaceholder ? "Chưa rõ" : data.fullName)
    .trim()
    .split(/\s+/);
  const lastName = nameParts[nameParts.length - 1];
  const tempAvatar = lastName ? lastName[0].toUpperCase() : "?";

  const [imgError, setImgError] = React.useState(false);
  const mediaUrl = data.mediaId
    ? (mockDb.media.find((p) => p.id === data.mediaId)?.url ??
      `https://media.mock/${data.mediaId}.png`)
    : null;

  return (
    <div
      className={`relative px-4 py-3 shadow-sm rounded-xl border-2 bg-card transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring ${data.gender === "MALE" ? "border-blue-400" : "border-pink-400"} ${data.highlighted ? "ring-4 ring-amber-400" : ""}`}
    >
      {data.isPinned && (
        <div
          className={
            "absolute -top-1.5 -right-1.5 w-3 h-3 bg-red-500 rounded-full border-2 border-white"
          }
        />
      )}
      <div className={"flex items-center"}>
        {mediaUrl && !imgError ? (
          <Image
            src={mediaUrl}
            alt={data.fullName}
            width={32}
            height={32}
            unoptimized
            className={"rounded-full w-8 h-8 object-cover mr-2"}
            onError={() => setImgError(true)}
          />
        ) : (
          <div
            className={
              "rounded-full w-8 h-8 flex items-center justify-center bg-gray-100 mr-2 text-xs font-bold"
            }
          >
            {tempAvatar}
          </div>
        )}
        <div className={"ml-2"}>
          <div className={"text-sm font-bold"}>{displayName}</div>
          {data.placeholder && showHidden && (
            <div className={"text-xs font-semibold text-amber-600"}>
              Chưa rõ
            </div>
          )}
          {data.relationshipLabel && (
            <div className={"text-xs font-semibold text-amber-600"}>
              {data.relationshipLabel}
            </div>
          )}
          {!isPlaceholder && (
            <div className={"text-gray-500 text-xs"}>{data.gender}</div>
          )}
        </div>
      </div>

      <HandleBoundary>
        <Handle
          type={"source"}
          position={Position.Bottom}
          id={"b"}
          className={"w-5 h-5 !bg-foreground border-2 border-background"}
        />
        <Handle
          type={"source"}
          position={Position.Right}
          id={"r"}
          className={"w-5 h-5 !bg-foreground border-2 border-background"}
        />
        <Handle
          type={"target"}
          position={Position.Top}
          id={"t"}
          className={"w-5 h-5 !bg-foreground border-2 border-background"}
        />
        <Handle
          type={"target"}
          position={Position.Left}
          id={"l"}
          className={"w-5 h-5 !bg-foreground border-2 border-background"}
        />
      </HandleBoundary>
    </div>
  );
};
