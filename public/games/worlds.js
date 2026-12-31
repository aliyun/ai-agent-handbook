'use strict';
const worlds=[null,{
 name:['霓湾夜航','Neon Bay'],short:['霓湾','Bay'],phase:['观测','Observe'],kind:['动力翼装','Jet wingsuit'],
 intro:['从 428 米的停机坪跳下。追上雨夜的末班列车，在雷暴中找回海湾信标。','Leap from a rooftop 428 metres up. Catch the last train and find the bay beacon in a thunderstorm.'],
 premise:['从玻璃连廊下掠过，沿高架追上列车。雷暴切断定位后，顺着桥索上的灯光，贴海飞回信标。','Cut beneath a skywalk and fly alongside a train. When the storm knocks out your signal, follow the bridge lights across the bay.'],
 lesson:['按 J 回看 WH-07 模拟信号中断的那一刻。把高度、转向和加速放在同一条时间线上，看看失联时飞行还在继续吗？','Press J to find the simulated WH-07 outage. Check altitude, steering and speed on the same timeline to see whether your flight continued.'],
 scenes:[['贴着玻璃连廊下方飞过去。','Duck under the glass skywalk.'],['右边，末班车来了。','The last train is on your right.'],['信号断了，跟着塔灯飞。','Signal lost. Follow the tower lights.'],['穿过桥塔，贴海飞行。','Clear the pylons and skim the bay.']],
 color:'#95e8f8'
},{
 name:['昆仑雪脊','Kunlun Ridge'],short:['雪脊','Snow'],phase:['审计','Audit'],kind:['双板速降','Alpine skiing'],
 intro:['蓝旗通往金殿，新插的红旗却指向断崖。穿过旗门收集金印，查清谁改了路线。','Blue flags lead to the palace. Red flags point over the cliff. Collect seals to find out who changed the route.'],
 premise:['横风扫过雪脊，红旗指向了地图上没有的路。压低重心冲出雪檐，低头时你才看清，峡谷里有一道金纹正在上升。','The pennants lead off the map. Tuck low over the snow lip. Look down and a trace of gold is rising through the gorge.'],
 lesson:['红旗是一道新指令，金印记录着授权。滑到终点，看看你的操作轨迹，核对谁在什么时候改动了哪些路标。','The new flags are an instruction. The seals document its authority. Finish the run to trace your inputs and check who changed which markers and when.'],
 scenes:[['前面的雪檐在裂。压低重心！','The cornice is cracking. Tuck in!'],['稳住。脚下有东西在动……','Hold steady. Something’s moving below us…'],['那座山，伸手接住了我们。','The mountain reached out to catch us.'],['把红旗上的金印和掌心的纹章放在一起。','Compare the seals on the flags with the mark on the palm.']],
 third:['滑上掌心','Land on the palm'],color:'#d6edff'
},{
 name:['赤沙日轮','The Sun Engine'],short:['日轮','Desert'],phase:['评估','Evaluate'],kind:['火山矿车','Volcanic mine cart'],
 intro:['脚下的熔河亮了。沿悬轨冲入日轮，在火山灰吞没出口前逃出去。','The lava river is glowing. Race through the sun wheel before ash buries the exit.'],
 premise:['车轮声突然消失，脚下只剩翻滚的熔岩。等车轮重新咬住铁轨，前方铸炉里，两座日晷正朝相反的方向摆动。','The wheels fall silent over a shaft of molten rock. When they catch the rails again, two giant sundials swing in opposite directions ahead.'],
 lesson:['提前 0.7 秒，能猜到你会拾到哪枚印记吗？对比只看位置和同时考虑转向速度的两种预测，用实际拾取结果检验。','Can we predict a pickup 0.7 seconds ahead? Compare position alone with a forecast that includes steering velocity, using your actual run as the test.'],
 scenes:[['熔岩从崖壁里涌出来了。','Lava is spilling down the cliff.'],['注意断轨，随后沿竖井直上炉顶。','Clear the gap, then climb the furnace wall.'],['跟着光，穿过摆动的日晷。','Follow the light past the swinging sundial.'],['火山灰追上来了。','The ash cloud is catching up.']],
 color:'#ffd483'
},{
 name:['逆流天河','The Rising River'],short:['天河','River'],phase:['实验','Experiment'],kind:['雨林漂流','Whitewater kayak'],
 intro:['石桥塌了。冲上倒流的瀑布，在云海追上那道遮天的巨影。','The bridge is falling. Race up a waterfall and follow a giant shadow into the clouds.'],
 premise:['倒下的巨榕封住了峡谷。压低身体，从树干下掠过，顺着水流直上云端。镜湖深处，最后一道石闸正在落下。','Duck beneath the falling banyan. Follow the current up into the sky. Beyond the clouds the last temple gate is sinking into the lake.'],
 lesson:['如果转向快 20%，同样的操作会拾到更多印记吗？复盘时每段都从原来的位置开始，只改变转向速度。','Would 20% faster steering collect more seals? Replay the same turns from each segment’s starting position and change only the steering speed.'],
 scenes:[['听，左岸的树根在断。','Listen. Roots are snapping on the left.'],['瀑布开始向上流了。','The falls are flowing upward.'],['看，巨鳐在给我们带路。','The giant ray is showing us the way.'],['看水下。它回来了。','Look down. It’s back.']],
 color:'#9ff3d3'
},{
 name:['云上鲸城','City of the Sky Whale'],short:['鲸城','Sky'],phase:['优化','Optimize'],kind:['翼装飞行','Wingsuit flight'],
 intro:['收翼俯冲，穿过云墙。听见鲸鸣时，抬头看那座正在迁徙的城。','Dive through a wall of clouds. When you hear the whale, look up for a city on the move.'],
 premise:['贴着石壁飞过风轮，云层深处传来一声长鸣。巨鲸正从你身边升起。跟上它，借上升气流飞进鲸背上的城。','Skim the cliffs past a spinning turbine. A whale calls from inside the clouds. Glide alongside it and ride the thermal into the city on its back.'],
 lesson:['错过一枚印记，下一枚会更容易吸附。复盘时对比原来的拾取范围，看看这次调整多拾到了几枚。','Miss a seal and the next one gets a little easier to collect. See how many extra seals this adjustment recovered compared with the original reach.'],
 scenes:[['收翼，穿过前面的石窗。','Tuck and dive through the arch.'],['穿过风轮，借气流直冲云顶。','Skim the blades and ride the updraft.'],['和巨鲸并肩，跟着它去云上的城。','Glide beside the whale to the city above the clouds.'],['城门正在合拢，顺着灯光冲过去。','Follow the lights through the closing gates.']],
 color:'#ffcf86'
}]

