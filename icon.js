const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs')
loadImage('icons.png').then(a=>{for(let n of [76,152]){
 const cv=createCanvas(n,n),c=cv.getContext('2d'),g=c.createLinearGradient(0,0,n,n);g.addColorStop(0,'#1c1949');g.addColorStop(1,'#064884');c.fillStyle=g;c.fillRect(0,0,n,n);c.drawImage(a,0,0,313,313,n*.04,n*.05,n*.91,n*.91);fs.writeFileSync('Icon'+(n==76?'':'@2x')+'.png',cv.toBuffer('image/png'))
}})
