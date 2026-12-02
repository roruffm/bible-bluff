import { describe,expect,it } from 'vitest';
import { SHEEP_TOUCH_REACTIONS,sheepTouchBag,sheepTouchGaze,type SheepTouchReaction } from '../src/shared/kids-club-sheep';

describe('Salomäh touch reactions',()=>{
  it.each([0,.17,.5,.999999])('gives every reaction a turn without repeating at a bag boundary (%s)',random=>{
    let previous:SheepTouchReaction|undefined;
    for(let round=0;round<20;round++){
      const bag=sheepTouchBag(previous,()=>random);
      expect(new Set(bag)).toEqual(new Set(SHEEP_TOUCH_REACTIONS));
      expect(bag).toHaveLength(4);
      expect(bag[0]).not.toBe(previous);
      previous=bag.at(-1);
    }
  });
  it('changes the surprise order with the random input',()=>{
    expect(sheepTouchBag(undefined,()=>0)).not.toEqual(sheepTouchBag(undefined,()=>.999999));
  });
  it('looks toward a left, right, high or low tap and keeps keyboard activation neutral',()=>{
    expect(sheepTouchGaze(0,.4).x).toBeLessThan(0);
    expect(sheepTouchGaze(1,.4).x).toBeGreaterThan(0);
    expect(sheepTouchGaze(.65,0).y).toBeLessThan(0);
    expect(sheepTouchGaze(.65,1).y).toBeGreaterThan(0);
    expect(sheepTouchGaze(.65,.4)).toMatchObject({x:0,y:0,tilt:0});
  });
  it('keeps gaze and jump distance bounded even when a pointer leaves the target',()=>{
    for(const [x,y] of [[-5,-8],[8,9],[NaN,Infinity]]){
      const gaze=sheepTouchGaze(x,y);
      expect(Math.abs(gaze.x)).toBeLessThanOrEqual(26);
      expect(Math.abs(gaze.y)).toBeLessThanOrEqual(22);
      expect(Math.abs(gaze.tilt)).toBeLessThanOrEqual(12);
      expect(Math.abs(gaze.hop)).toBe(30);
    }
  });
});
