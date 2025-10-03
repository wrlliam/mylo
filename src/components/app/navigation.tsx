import { Session, User } from "better-auth";
import { Avatar } from "../Avatar";
import { useState } from "react";

export type AppNavigationProps = {
  data: {
    session: Session;
    user: User;
  };
};
export default function AppNavigation(props: AppNavigationProps) {
  const [dropdown, setDropdown] = useState<boolean>(false);
  return (
    <div className="flex  justify-between p-[1rem]">
      <div className="cursor-pointer">
        <Avatar email={props.data.user.email} />
      </div>
    </div>
  );
}
