import SidebarProvider from "./sidebarProvider";
import SocketProvider from "./socketProvider";
import UserProvider from "./userProvider";

export default function AllProvider({ children }) {
  return (
    <UserProvider>
      <SocketProvider>
        <SidebarProvider>{children}</SidebarProvider>
      </SocketProvider>
    </UserProvider>
  );
}
