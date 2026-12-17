import Play from './Play'
import './bench.css'
const title = 'Mochi Bench'
const description = 'Try doing a personal assistant’s job. You and the model have the same tools, the same rules, and 12 moves. Everything here is simulated.'
const url = 'https://tsatsin.com/mochi/bench/'
export const metadata = {
  title,description,alternates:{canonical:url},
  icons:{icon:'/mochi-app/pig.png',apple:'/mochi-app/pig.png'},
  openGraph:{title,description,url,type:'website',images:['/mochi-media/mochi-share.png']},
  twitter:{card:'summary_large_image',title,description,images:['/mochi-media/mochi-share.png']}
}
export default function Page(){
 return <main className="mbx">
  <header><a href="/mochi/"><img src="/mochi-app/pig.png" alt="" width="42" height="42"/>Mochi</a><span>/</span> Bench
    <a href="#method">How scoring works ↓</a></header>
  <Play/>
  <section id="method">
   <h2>How scoring works</h2>
   <div className="notes">
    <article><h3>One detail changes</h3><p>Every case has a twin. The opening request stays the same, but one source changes. A move that works in one can fail in the other.</p></article>
    <article><h3>Five checks</h3><p>You pass when all five checks pass. The verifier checks the final records and looks back for violations, even if a tool blocked them. More than one path can work.</p></article>
    <article><h3>Real model, simulated tools</h3><p>The model replays come from local Qwen3 1.7B runs on the two coffee cases. The other cases use scripted solutions. No accounts are connected.</p></article>
   </div>
   <details><summary>What we learned from other benchmarks</summary>
   <p><a href="https://arxiv.org/abs/2601.11868">Terminal-Bench</a> separates the task, environment, solution and tests. <a href="https://arxiv.org/abs/2407.18901">AppWorld</a> checks for unintended changes. <a href="https://arxiv.org/abs/2406.12045">τ-bench</a> compares the final state against a goal and measures consistency across repeated runs. <a href="https://www.swebench.com/SWE-bench/guides/evaluation/">SWE-bench</a> runs tests in a reproducible environment. <a href="https://arxiv.org/abs/2307.13854">WebArena</a> checks whether a task actually worked.</p>
   <p>This public practice set includes the answers in its source. Use fresh private cases to measure generalization.</p></details>
   <footer><a href="https://github.com/nuxdie/tsatsin.com/tree/main/bench">Run it locally ↗</a><a href="/mochi/">About Mochi ↗</a></footer>
  </section>
 </main>
}
