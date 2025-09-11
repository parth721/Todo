import pkg from "pg";
const {Pool} = pkg;

const pool = new Pool({
    user: 'myuser',
    host: 'localhost',
    database: 'mytodo',
    password: 'test',
    port: 5432,
});

export default pool;
