import SocketProvider from "./socketProvider";
import UserProvider from "./userProvider";

export default function AllProvider({ children }) {
  return (
    <UserProvider>
      <SocketProvider>{children}</SocketProvider>
    </UserProvider>
  );
}
