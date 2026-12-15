import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { copyFileSync, mkdirSync } from 'node:fs'

// https://vite.dev/config/
export default defineConfig({
  base: '/manager/',
  plugins: [react(), {
    name:'manager-parcerias',apply:'build',
    writeBundle(){
      for(const file of ['parcerias/index.html','parcerias/admin.js','gallery/editor.js','gallery/editor.css','gallery/store.js','gallery/store.css','gallery/design.css','gallery/art.js','gallery/composer.js']){
        mkdirSync('dist/'+file.split('/')[0],{recursive:true})
        copyFileSync(file,'dist/'+file)
      }
    }
  }],
})
