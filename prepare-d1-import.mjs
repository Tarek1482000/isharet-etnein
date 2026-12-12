// Run locally against a D1 SQL export. The generated file contains private user data.
// It is intentionally stored outside the repository and must not be committed or shared.
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
const source=process.argv[2];
if(!source)throw Error('Usage: node prepare-d1-import.mjs <D1 SQL export path>');
const db=new DatabaseSync(':memory:');
db.exec(readFileSync(resolve(source),'utf8'));
const tables=['rooms','accounts','account_sessions','account_limits','room_stickers','room_push','web_topics','room_media','room_media_chunks','account_friends','account_room_invites'];
// Preserve confirmed addresses from newer exports. Pending verification codes stay in the old environment.
if(db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='account_emails'").get())tables.push('account_emails');
const quote=value=>{if(value===null)return 'NULL';if(typeof value==='number'&&Number.isSafeInteger(value))return String(value);if(typeof value==='string')return "'"+value.replaceAll("'","''")+"'";throw Error('Unexpected value in export');};
const counts={};const statements=['BEGIN;','SET LOCAL standard_conforming_strings = on;'];
for(const table of tables){
 const rows=db.prepare('SELECT * FROM '+table).all();counts[table]=rows.length;
 const columns=db.prepare('PRAGMA table_info('+table+')').all().map(column=>column.name);
 if(!columns.length||columns.some(column=>!/^[a-z_][a-z0-9_]*$/.test(column)))throw Error('Invalid export schema: '+table);
 statements.push(`DO $$ BEGIN IF EXISTS (SELECT 1 FROM lamma.${table}) THEN RAISE EXCEPTION 'Target table is not empty: ${table}'; END IF; END $$;`);
 for(const row of rows)statements.push(`INSERT INTO lamma.${table} (${columns.join(',')}) VALUES (${columns.map(column=>quote(row[column])).join(',')});`);
 statements.push(`DO $$ BEGIN IF (SELECT count(*) FROM lamma.${table}) <> ${rows.length} THEN RAISE EXCEPTION 'Row count mismatch: ${table}'; END IF; END $$;`);
}
statements.push('COMMIT;');
const target=join(mkdtempSync(join(tmpdir(),'lamma-private-import-')),'import.sql');
writeFileSync(target,statements.join('\n'),{mode:0o600,flag:'wx'});
console.log('Private import file (keep outside Git): '+target);console.log('Rows verified in source:',counts);
