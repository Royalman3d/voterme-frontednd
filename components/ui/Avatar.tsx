"use client";

import Image from "next/image";
import { useState } from "react";

type AvatarProps = {
  src?: string | null;
  initial?: string | undefined;
  className?: string;
};

function Avatar(props: AvatarProps) {
  return <AvatarContent key={props.src ?? ""} {...props} />;
}

function AvatarContent({ src, initial = "_", className = "" }: AvatarProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`grid shrink-0 rounded-full place-items-center overflow-hidden text-xs font-semibold text-white ${className}`}
    >
      {src && !failed ? (
        <Image
          src={src}
          alt=""
          width={96}
          height={96}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="size-full object-cover"
          loading="eager"
        />
      ) : (
        initial?.charAt(0) || "?"
      )}
    </div>
  );
}

export default Avatar;
