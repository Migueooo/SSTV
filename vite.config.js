import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
export default defineConfig({base:"/",plugins:[tailwindcss()],publicDir:"public",server:{proxy:{"/img":{target:"https://www.erikraft.com",changeOrigin:true,secure:true}}}});
