import fs from 'node:fs';const d=JSON.parse(fs.readFileSync(new URL('../data/pantera-pilot-held-banks.json',import.meta.url)));
if(d.unmappedExplicit.length!==8||!d.genericFallbackBanned||d.fixedExactNameJoin!==11)process.exit(1);
console.log('pantera-pilot PASS unmapped=8 fixed=11 heldBanks='+d.heldBanksBatch.length);
