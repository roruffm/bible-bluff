import type { PaintFills } from '../../shared/kids-club-paint';

export interface PaintRegions { width:number;height:number;labels:Uint32Array;count:number }
/** Label closed white areas once. Dark linework stays fixed when a child changes colors. */
export function paintRegions(pixels:Uint8ClampedArray,width:number,height:number):PaintRegions {
  if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||pixels.length!==width*height*4)throw new Error('Invalid coloring picture');
  const size=width*height,labels=new Uint32Array(size),queue=new Uint32Array(size);
  const light=(i:number)=>pixels[i*4]>220&&pixels[i*4+1]>220&&pixels[i*4+2]>220;
  let count=0;
  for(let seed=0;seed<size;seed++){
    if(labels[seed]||!light(seed))continue;
    count++;let head=0,tail=1;queue[0]=seed;labels[seed]=count;
    const visit=(next:number)=>{if(!labels[next]&&light(next)){labels[next]=count;queue[tail++]=next;}};
    while(head<tail){
      const i=queue[head++],x=i%width;
      if(x>0)visit(i-1);if(x+1<width)visit(i+1);if(i>=width)visit(i-width);if(i+width<size)visit(i+width);
    }
  }
  // Tint anti-aliased boundary pixels too, without crossing opaque black contours.
  for(let pass=0;pass<2;pass++){
    const before=labels.slice();
    for(let i=0;i<size;i++){
      if(before[i]||Math.max(pixels[i*4],pixels[i*4+1],pixels[i*4+2])<=30)continue;
      const x=i%width;
      labels[i]=(x>0?before[i-1]:0)||(x+1<width?before[i+1]:0)||(i>=width?before[i-width]:0)||(i+width<size?before[i+width]:0);
    }
  }
  return {width,height,labels,count};
}
export function renderPaint(source:Uint8ClampedArray,regions:PaintRegions,fills:PaintFills):Uint8ClampedArray {
  const result=new Uint8ClampedArray(source),colors=new Uint8Array((regions.count+1)*3);colors.fill(255);
  for(const [area,color] of Object.entries(fills)){
    const id=Number(area);if(id<1||id>regions.count||!/^#[0-9a-f]{6}$/.test(color))continue;
    colors[id*3]=parseInt(color.slice(1,3),16);colors[id*3+1]=parseInt(color.slice(3,5),16);colors[id*3+2]=parseInt(color.slice(5,7),16);
  }
  for(let i=0;i<regions.labels.length;i++){
    const id=regions.labels[i];if(!id)continue;
    for(let channel=0;channel<3;channel++)result[i*4+channel]=source[i*4+channel]*colors[id*3+channel]/255;
  }
  return result;
}
