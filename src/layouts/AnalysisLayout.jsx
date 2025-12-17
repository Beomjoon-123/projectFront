import { Outlet } from "react-router-dom";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

export default function AnalysisLayout() {
  return (
    <>
      <Header />

      <div style={styles.body}>
        <main style={styles.main}>
          <Outlet />
        </main>
      </div>
    </>
  );
}

const styles = {
  body: {
    display: "flex",
    marginTop: 64,
    height: "calc(100vh - 64px)",
  },
  main: {
    flex: 1,
    overflowY: "auto",
    padding: "40px 32px",
    background: "#f9fafb",
  },
};
