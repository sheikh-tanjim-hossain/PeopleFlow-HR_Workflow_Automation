import { AnimatePresence, MotionConfig } from "motion/react";
import { Outlet, useNavigation } from "react-router";
import Foorter from "./component/Footer";
import GlobalSpinner from "./component/GlobalSpinner";
import Header from "./component/Header";

export default function App() {
  const navigation = useNavigation();
  const isNavigating = navigation.state === "loading";

  return (
    <MotionConfig reducedMotion="user">
      <Header />
      <main className="relative w-full">
        <AnimatePresence>{isNavigating && <GlobalSpinner />}</AnimatePresence>
        <Outlet />
      </main>
      <Foorter />
    </MotionConfig>
  );
}
