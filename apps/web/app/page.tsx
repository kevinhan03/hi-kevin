import { Flywheel } from "@/components/flywheel/Flywheel";
import styles from "@/components/flywheel/Flywheel.module.css";

export default function HomePage() {
  return (
    <main className={styles.stage}>
      <h1 className="sr-only">Hi Kevin</h1>
      <Flywheel />
    </main>
  );
}
