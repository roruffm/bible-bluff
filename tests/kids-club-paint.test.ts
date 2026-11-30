import { describe, expect, it } from 'vitest';
import { currentPaint, freshPaintGame, freshPaintSession, readPaintGame, updatePaint } from '../src/shared/kids-club-paint';
import { paintRegions, renderPaint } from '../src/client/lib/club-paint-regions';

describe('painting progress and undo',()=>{
  it('keeps each picture separate and restores an unfinished picture after reload',()=>{
    let state=updatePaint(freshPaintSession(freshPaintGame()),{type:'open',story:'schaf'});
    state=updatePaint(state,{type:'color',area:1,color:'#eb6060'});
    state=updatePaint(state,{type:'open',story:'noah'});
    state=updatePaint(state,{type:'color',area:4,color:'#72bced'});
    expect(currentPaint(state.game)).toEqual({4:'#72bced'});
    state=updatePaint(state,{type:'open',story:'schaf'});
    expect(currentPaint(state.game)).toEqual({1:'#eb6060'});
    expect(readPaintGame(JSON.stringify(state.game))).toEqual(state.game);
    expect(state.game.pages.noah.fills).toEqual({4:'#72bced'});
  });
  it('supports undo, redo, erasing and reversible clearing without changing other pages',()=>{
    let state=updatePaint(freshPaintSession(freshPaintGame()),{type:'open',story:'schaf'});
    state=updatePaint(state,{type:'color',area:1,color:'#eb6060'});
    state=updatePaint(state,{type:'color',area:2,color:'#72bced'});
    state=updatePaint(state,{type:'undo'});expect(currentPaint(state.game)).toEqual({1:'#eb6060'});
    state=updatePaint(state,{type:'redo'});expect(currentPaint(state.game)).toEqual({1:'#eb6060',2:'#72bced'});
    state=updatePaint(state,{type:'color',area:1,color:'#ffffff'});expect(currentPaint(state.game)).toEqual({2:'#72bced'});
    state=updatePaint(state,{type:'clear'});expect(currentPaint(state.game)).toEqual({});
    state=updatePaint(state,{type:'undo'});expect(currentPaint(state.game)).toEqual({2:'#72bced'});
  });
  it('invalidates redo after a new color, skips duplicate strokes and bounds history',()=>{
    let state=updatePaint(freshPaintSession(freshPaintGame()),{type:'open',story:'schaf'});
    state=updatePaint(state,{type:'color',area:1,color:'#eb6060'});
    expect(updatePaint(state,{type:'color',area:1,color:'#eb6060'})).toBe(state);
    state=updatePaint(state,{type:'undo'});
    state=updatePaint(state,{type:'color',area:1,color:'#72bced'});expect(state.future).toHaveLength(0);
    for(let i=0;i<80;i++)state=updatePaint(state,{type:'color',area:1,color:i%2?'#eb6060':'#72bced'});
    expect(state.past).toHaveLength(50);
  });
  it('rejects late previews from a previous picture or previous set of colors',()=>{
    let state=updatePaint(freshPaintSession(freshPaintGame()),{type:'open',story:'schaf'});
    state=updatePaint(state,{type:'color',area:1,color:'#eb6060'});
    const image='data:image/webp;base64,AAAA';
    expect(updatePaint(state,{type:'preview',story:'schaf',signature:'{}',image})).toBe(state);
    expect(updatePaint(state,{type:'preview',story:'noah',signature:JSON.stringify(currentPaint(state.game)),image})).toBe(state);
    const next=updatePaint(state,{type:'preview',story:'schaf',signature:JSON.stringify(currentPaint(state.game)),image});
    expect(next.game.pages.schaf.preview).toBe(image);expect(next.past).toEqual(state.past);
  });
  it.each([null,'bad','{}',JSON.stringify({version:1,story:'unknown',pages:{}}),JSON.stringify({version:1,story:null,pages:{schaf:{fills:{1:'javascript:bad'}}}}),JSON.stringify({version:1,story:'schaf',pages:{schaf:{fills:{'-1':'#eb6060'}}}})])('safely rejects malformed saved colors: %s',raw=>{
    expect(readPaintGame(raw)).toBeNull();
  });
});

describe('connected painting areas',()=>{
  function image(rows:string[]){
    const pixels=new Uint8ClampedArray(rows.join('').length*4);
    rows.join('').split('').forEach((value,i)=>{const shade=value==='#'?0:value==='.'?255:170;pixels.set([shade,shade,shade,255],i*4);});
    return {pixels,regions:paintRegions(pixels,rows[0].length,rows.length)};
  }
  it('colors only the tapped closed area and preserves every black outline',()=>{
    const {pixels,regions}=image(['#######','#..#..#','#..#..#','#######']);
    const left=regions.labels[8],right=regions.labels[11];expect(left).not.toBe(right);
    const rendered=renderPaint(pixels,regions,{[left]:'#eb6060'});
    expect(Array.from(rendered.slice(8*4,8*4+4))).toEqual([235,96,96,255]);
    expect(Array.from(rendered.slice(11*4,11*4+4))).toEqual([255,255,255,255]);
    for(let i=0;i<regions.labels.length;i++)if(pixels[i*4]===0)expect(Array.from(rendered.slice(i*4,i*4+4))).toEqual([0,0,0,255]);
    expect(renderPaint(pixels,regions,{})).toEqual(pixels);
  });
  it('keeps diagonal areas separate and includes gray antialias edges without crossing black lines',()=>{
    const diagonal=image(['.#','#.']);expect(diagonal.regions.count).toBe(2);
    const {pixels,regions}=image(['########','#.g##g.#','########']);
    const left=regions.labels[9],right=regions.labels[14];expect(left).not.toBe(right);
    expect(regions.labels[10]).toBe(left);expect(regions.labels[13]).toBe(right);
    const rendered=renderPaint(pixels,regions,{[left]:'#eb6060'});
    expect(rendered[10*4]).toBeLessThan(170);expect(rendered[13*4]).toBe(170);
  });
});
