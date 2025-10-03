import Image from "next/image";
import { sha256 } from "js-sha256";

type AvatarProps = {
  email: string;
  size?: number;
};

export function Avatar({ email, size = 28 }: AvatarProps) {
  const emailHash = sha256(email.toLowerCase().trim());
  const gravatarUrl = `https://gravatar.com/avatar/${emailHash}?s=${size}&d=mp`;

  return (
    <Image
      src={gravatarUrl}
      alt={`${email}'s avatar`}
      width={size}
      height={size}
      className="rounded-full"
    />
  );
}
