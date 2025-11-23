declare module 'react-native-sqlite-storage' {
    export interface SQLiteDatabase {
        executeSql(
            sql: string,
            params?: any[],
            success?: (tx: any, results: ResultSet) => void,
            error?: (tx: any, error: any) => void
        ): Promise<[ResultSet]>;
        transaction(
            callback: (tx: Transaction) => void,
            error?: (error: any) => void,
            success?: () => void
        ): void;
        close(): Promise<void>;
    }

    export interface Transaction {
        executeSql(
            sql: string,
            params?: any[],
            success?: (tx: Transaction, results: ResultSet) => void,
            error?: (tx: Transaction, error: any) => void
        ): void;
    }

    export interface ResultSet {
        insertId: number;
        rowsAffected: number;
        rows: ResultSetRowList;
    }

    export interface ResultSetRowList {
        length: number;
        item(index: number): any;
        raw(): any[];
    }

    export interface DatabaseParams {
        name: string;
        location?: string;
        createFromLocation?: number | string;
    }

    export default class SQLite {
        static DEBUG(debug: boolean): void;
        static enablePromise(enable: boolean): void;
        static openDatabase(
            params: DatabaseParams,
            success?: () => void,
            error?: (error: any) => void
        ): Promise<SQLiteDatabase>;
    }
}
