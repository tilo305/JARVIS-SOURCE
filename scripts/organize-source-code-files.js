/**
 * Script to normalize file names in SOURCE CODE folder
 * Converts mixed-case names to kebab-case
 */

import { readdir, rename } from 'fs/promises';
import { join } from 'path';

const sourceCodeDir = join(process.cwd(), 'SOURCE CODE');

// Mapping of old names to new normalized names
const nameMappings = {
  'aPi SoUrCe CoDe.md': 'api-source-code.md',
  'aUdIo PrOcEsSiNg.md': 'audio-processing.md',
  'aUdIo SoUrCe CoDe.md': 'audio-source-code.md',
  'aUdIoWoRkLeT dOcS.md': 'audioworklet-docs.md',
  'aUdIoWoRkLeT rEqUiReMeNtS.md': 'audioworklet-requirements.md',
  'bAcKeNd SoUrCe CoDe.md': 'backend-source-code.md',
  'bLeNdEr dOcS.md': 'blender-docs.md',
  'bOoK oN vOiCe BoT dEsIgN.md': 'book-on-voice-bot-design.md',
  'bOoKs On Ui.md': 'books-on-ui.md',
  'cArTeSiA dOcS.md': 'cartesia-docs.md',
  'cArTeSiA rEqUiReMeNtS.md': 'cartesia-requirements.md',
  'cArTeSiA SoUrCe CoDe.md': 'cartesia-source-code.md',
  'cArTeSiA tEsTs.md': 'cartesia-tests.md',
  'cSp DoCs.md': 'csp-docs.md',
  'dOcKeR mCp.md': 'docker-mcp.md',
  'eLeCtRoN dOcS.md': 'electron-docs.md',
  'eLeCtRoN SoUrCe CoDe.md': 'electron-source-code.md',
  'eSLiNt DoCs.md': 'eslint-docs.md',
  'fRoNtEnD SoUrCe CoDe.md': 'frontend-source-code.md',
  'gHiDrA eNgInEeRiNg.md': 'ghidra-engineering.md',
  'gOoGlE hOmE.md': 'google-home.md',
  'hiSsiNg FiX.md': 'hissing-fix.md',
  'iPc DoCs.md': 'ipc-docs.md',
  'iPc TeStS.md': 'ipc-tests.md',
  'jEsT dOcS.md': 'jest-docs.md',
  'mCp DoCs.md': 'mcp-docs.md',
  'MCP SoUrCe CoDe.md': 'mcp-source-code.md',
  'nOdEjS SoUrCe CoDe.md': 'nodejs-source-code.md',
  'nOoMo 3D wEbSiTe.md': 'noomo-3d-website.md',
  'nUtJs DoCs.md': 'nutjs-docs.md',
  'oLLaMa SoUrCe CoDe.md': 'ollama-source-code.md',
  'pC cOnTrOL sTaCk.md': 'pc-control-stack.md',
  'pIcOvOiCe DoCs.md': 'picovoice-docs.md',
  'RMS.md': 'rms.md',
  'sCraTcHy.md': 'scratchy.md',
  'sTaTiC fiX.md': 'static-fix.md',
  'sUpaBaSe sOuRcE cOdE.md': 'supabase-source-code.md',
  'sYsTeM pRoMpTs.md': 'system-prompts.md',
  'tHrEe Js dOcS.md': 'three-js-docs.md',
  'UI SoUrCe CoDe.md': 'ui-source-code.md',
  'vAd DoCs.md': 'vad-docs.md',
  'vAd SoUrCe CoDe.md': 'vad-source-code.md',
  'VAD tEsTs.md': 'vad-tests.md',
  'viTe dOcS.md': 'vite-docs.md',
  'vOiCe BriDgE tEsTs.md': 'voice-bridge-tests.md',
  'wAkE wOrD sOuRcE cOdE.md': 'wake-word-source-code.md',
  'wAkE wOrD tEsTs.md': 'wake-word-tests.md',
  'zEn DeBuGgEr.md': 'zen-debugger.md',
  'zOo.md': 'zoo.md'
};

async function normalizeFiles() {
  try {
    const files = await readdir(sourceCodeDir);
    let renamed = 0;
    let skipped = 0;

    for (const file of files) {
      if (nameMappings[file]) {
        const oldPath = join(sourceCodeDir, file);
        const newPath = join(sourceCodeDir, nameMappings[file]);
        
        try {
          await rename(oldPath, newPath);
          console.log(`✓ Renamed: ${file} → ${nameMappings[file]}`);
          renamed++;
        } catch (error) {
          if (error.code === 'EEXIST') {
            console.log(`⚠ Skipped: ${file} (target already exists)`);
            skipped++;
          } else {
            console.error(`✗ Error renaming ${file}:`, error.message);
          }
        }
      }
    }

    console.log(`\n✅ Normalization complete: ${renamed} renamed, ${skipped} skipped`);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

normalizeFiles();

