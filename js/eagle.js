// Полёт над перевалом. Координаты крыла заданы от плеча до маховых перьев.
(() => {
    const scene = document.querySelector('.hero');
    const bird = scene.querySelector('.eagle');
    const ctx = bird.getContext('2d');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const {sin, cos, PI} = Math;
    const tau = 2 * PI;
    const wing = [
        [0,7],[8,9],[20,10],[28,11],[36,9],[45,8],[51,10],
        [50,8],[42,6],[54,6],[55,5],[45,3],[56,2],[55,1],
        [45,0],[55,-2],[54,-3],[44,-3],[52,-6],[51,-7],
        [41,-6],[46,-9],[44,-10],[33,-10],[24,-9],[13,-8],[0,-6]
    ];
    const body = [[0,19],[2,16],[3,12],[5,7],[5,-5],[3,-12],
        [8,-22],[3,-23],[-3,-23],[-8,-22],[-3,-12],[-5,-5],
        [-5,7],[-3,12],[-2,16]];
    let width, visible = false, frame, previous, time = 0;
    const title = scene.querySelector('h1');
    const period = 40;
    let routes, length, offset;
    // Две видимые части пути. За хребтом птица меняет сторону,
    // за границей кадра начинается следующий пролёт.
    function curve(points) {
        const nodes = [];
        let distance = 0;
        for (let k=0; k+3<points.length; k+=3) {
            for (let i=k ? 1 : 0; i<=256; i++) {
                const t = i/256, u = 1-t;
                const [x,y] = [0,1].map(axis =>
                    u**3*points[k][axis] + 3*u*u*t*points[k+1][axis] +
                    3*u*t*t*points[k+2][axis] + t**3*points[k+3][axis]);
                const last = nodes[nodes.length-1];
                if (last) distance += Math.hypot(x-last.x,y-last.y);
                nodes.push({x,y,distance});
            }
        }
        return {nodes,distance};
    }
    function buildRoute() {
        const size = parseFloat(getComputedStyle(title).fontSize);
        const top = title.getBoundingClientRect().top - scene.getBoundingClientRect().top;
        const margin = bird.offsetWidth / 2;
        const at = (x,y) => [width/2 + size*x, top + size*y];
        const descent = curve([
            [width+margin,top+.025*size], at(1.29,.15), at(.78,.53), at(.55,1.01)
        ]);
        // Первым из-за склона появляется кончик крыла. Набор высоты
        // проходит в просвете букв, затем орёл планирует влево над Р.
        const ascent = curve([
            at(-.69,1.01), at(-.81,.76), at(-.83,.53), at(-.84,.34),
            at(-.85,.15), at(-.92,-.09), at(-1.20,-.09),
            at(-1.34,-.09), [width*.07,top-.06*size], [-margin,top+.04*size]
        ]);
        routes = [descent,ascent];
        length = descent.distance + ascent.distance;
        offset = descent.nodes.find(p=>p.x <= width*.94).distance;
    }
    function position(t) {
        let d = (t/period*length + offset)%length;
        const returning = d >= routes[0].distance;
        if (returning) d -= routes[0].distance;
        const {nodes,distance} = routes[returning ? 1 : 0];
        let lo = 0, hi = nodes.length-1;
        while (hi-lo>1) {
            const mid = (lo+hi)>>1;
            if (nodes[mid].distance <= d) lo = mid;
            else hi = mid;
        }
        const a = nodes[lo], b = nodes[hi];
        const fraction = (d-a.distance)/(b.distance-a.distance);
        const dx = b.x-a.x, dy = b.y-a.y;
        return [a.x+dx*fraction,a.y+dy*fraction,returning,dx,dy,d/distance];
    }
    function draw(t) {
        if (!routes) return;
        const [x,y,returning,dx,dy,progress] = position(t);
        const a = tau*t/period;
        const speed = Math.hypot(dx,dy);
        const near = returning ? 2*progress-1 : 1-2*progress;
        const heading = .71*dx/speed;
        const front = dy/speed;
        const bank = .25*heading + .06*sin(3*a) + (returning ? .28*sin(progress*PI) : 0);
        // Четыре взмаха и короткое планирование каждые 3,33 секунды.
        const pulse = (t+.3)%(period/12);
        const beat = pulse < 2 ? Math.min(1,pulse/.32,(2-pulse)/.32) : 0;
        const scale = .92 + .08*near;
        bird.style.transform = 'translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) scale('+scale+')';
        bird.style.opacity = .9 + .06*near;
        ctx.setTransform(1,0,0,1,0,0);
        ctx.clearRect(0,0,176,176);
        ctx.translate(88,88);
        ctx.scale(1.42,1.42);
        ctx.fillStyle = '#100f0c';
        // Проекция крена, взмаха и запаздывающего изгиба концов крыльев.
        function silhouette(points, side) {
            ctx.beginPath();
            for (const [span, forward] of points) {
                const r = Math.abs(span)/56;
                const flex = side ? .105 + .035*sin(3*a) + .76*beat*sin(tau*pulse*2-r*.94) : 0;
                const angle = bank + side*flex;
                const across = span*side*cos(angle);
                const lift = span*side*sin(angle);
                const px = across*Math.sqrt(1-heading*heading) + forward*heading;
                const py = -.92*lift + .38*(forward*(.85 + .15*front)-across*heading);
                ctx.lineTo(px,py);
            }
            ctx.closePath();
            ctx.fill();
        }
        silhouette(wing,-1);
        silhouette(wing,1);
        silhouette(body,1);
        ctx.beginPath();
        ctx.ellipse(0,1,9,3.6,heading*.21,0,tau);
        ctx.fill();
    }
    function tick(now) {
        if (previous !== undefined) time += Math.min(80,now-previous)/1000;
        previous = now;
        draw(time);
        frame = requestAnimationFrame(tick);
    }
    function sync() {
        cancelAnimationFrame(frame);
        previous = undefined;
        if (visible && !document.hidden && !motion.matches) frame = requestAnimationFrame(tick);
    }
    new ResizeObserver(([entry])=>{
        width = entry.contentRect.width;
        buildRoute();
    }).observe(scene);
    new IntersectionObserver(([entry])=>{
        visible = entry.isIntersecting;
        sync();
    }).observe(scene);
    document.addEventListener('visibilitychange',sync);
    motion.addEventListener('change',sync);
})();
