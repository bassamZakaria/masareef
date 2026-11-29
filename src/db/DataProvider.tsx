import { SQLiteProvider, useSQLiteContext, type SQLiteDatabase } from "expo-sqlite";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

import { migrate } from "./schema";

const VersionContext = createContext<{ version: number; refresh: () => void }>({ version: 0, refresh: () => {} });

function VersionProvider({ children }: { children: ReactNode }) {
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => setVersion((v) => v + 1), []);
  return <VersionContext.Provider value={{ version, refresh }}>{children}</VersionContext.Provider>;
}

export function DataProvider({ children }: { children: ReactNode }) {
  return (
    <SQLiteProvider databaseName="masareef.db" onInit={migrate}>
      <VersionProvider>{children}</VersionProvider>
    </SQLiteProvider>
  );
}

export const useDb = useSQLiteContext;
export const useRefresh = () => useContext(VersionContext).refresh;

export function useQuery<T>(load: (db: SQLiteDatabase) => Promise<T>, deps: unknown[]): T | undefined {
  const db = useSQLiteContext();
  const { version } = useContext(VersionContext);
  const [data, setData] = useState<T>();
  useEffect(() => {
    let alive = true;
    load(db).then((d) => alive && setData(d));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db, version, ...deps]);
  return data;
}
