const axios = require("axios");
const cheerio = require("cheerio");
const BASE = "https://otakudesu.best";
exports.handler = async (event) => {
  const p = event.queryStringParameters || {};
  const action = p.action || "home";
  const slug = p.slug || "";
  const q = p.q || "";
  const headers = {"User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36"};
  const send = (statusCode, body) => ({statusCode, headers:{"content-type":"application/json; charset=utf-8","access-control-allow-origin":"*","cache-control":"public, max-age=180"}, body:JSON.stringify(body)});
  try {
    if (action === "home") {
      const html=(await axios.get(BASE,{headers,timeout:20000})).data, $=cheerio.load(html);
      const parse=(idx)=>$(".venz").eq(idx).find("ul > li").map((_,el)=>({
        title:$(el).find(".jdlflm").text().trim(),
        endpoint:(($(el).find(".thumb > a").attr("href")||"").split("/anime/")[1]||"").replace(/\/$/,""),
        thumb:$(el).find(".thumbz img").attr("src")||"",
        episode:$(el).find(".epz").text().trim(),
        upload_on:$(el).find(".newnime").text().trim(),
        status:$(el).find(".epztipe").text().trim()
      })).get().filter(x=>x.title&&x.endpoint);
      return send(200,{status:true,ongoing_anime:parse(0),complete_anime:parse(1)});
    }
    if (action === "search") {
      if(!q) return send(400,{status:false,message:"Parameter q wajib diisi"});
      const html=(await axios.get(`${BASE}/?s=${encodeURIComponent(q)}&post_type=anime`,{headers,timeout:20000})).data, $=cheerio.load(html);
      const results=$(".chivsrc > li").map((_,el)=>{const a=$(el).find("h2 a").first();return {title:a.text().trim(),endpoint:(a.attr("href")||"").split("/anime/")[1]?.replace(/\/$/,"")||"",thumb:$(el).find("img").attr("src")||"",genres:$(el).find(".set").eq(0).find("a").map((i,x)=>$(x).text().trim()).get(),status:$(el).find(".set").eq(1).text().trim(),rating:$(el).find(".set").eq(2).text().trim()}}).get().filter(x=>x.title&&x.endpoint);
      return send(200,{status:true,search_results:results});
    }
    if (action === "anime") {
      if(!slug) return send(400,{status:false,message:"Parameter slug wajib diisi"});
      const html=(await axios.get(`${BASE}/anime/${encodeURIComponent(slug)}/`,{headers,timeout:20000})).data, $=cheerio.load(html);
      const title=$(".jdlrx h1").first().text().trim()||$("h1").first().text().trim();
      const thumb=$(".fotoanime img").attr("src")||"";
      const synopsis=$(".sinopc p").map((i,e)=>$(e).text().trim()).get().join("\n");
      const episode_list=[];
      $(".episodelist ul li").each((i,e)=>{const a=$(e).find("a").first(),href=a.attr("href")||"";const endpoint=href.split("/episode/")[1]?.replace(/\/$/,"")||"";if(endpoint)episode_list.push({title:a.text().trim(),endpoint,date:$(e).find(".zeebr").text().trim()});});
      return send(200,{status:true,anime_detail:{title,thumb,synopsis,episode_list}});
    }
    if (action === "episode") {
      if(!slug) return send(400,{status:false,message:"Parameter slug wajib diisi"});
      const html=(await axios.get(`${BASE}/episode/${encodeURIComponent(slug)}/`,{headers,timeout:20000})).data, $=cheerio.load(html);
      const title=$(".venutama h1").first().text().trim()||$("h1").first().text().trim();
      let stream_link=$("#lightsVideo iframe").attr("src")||$("#lightsVideo").find("iframe").attr("src")||"";
      const downloads=$(".download ul li").map((i,e)=>({quality:$(e).find("strong").text().trim(),size:$(e).find("i").text().trim(),links:$(e).find("a").map((j,a)=>({server:$(a).text().trim(),url:$(a).attr("href")||""})).get()})).get();
      return send(200,{status:true,episode_detail:{title,stream_link,downloads}});
    }
    return send(400,{status:false,message:"Action tidak dikenal"});
  } catch(e) { return send(502,{status:false,message:"Gagal mengambil data Otakudesu",detail:e.response?`HTTP ${e.response.status}`:e.message}); }
};
