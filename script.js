const box = 20; //Grid tile size
const speed = 50 // Move every 50ms (20 times per sec)
 
window.onload = window.onresize = function(){
    canvas = document.getElementById('canvas')
    ctx = canvas.getContext('2d')
    const dpr = devicePixelRatio || 1 //Get screen sharpness

    //Calculating a clean size for fitting 20px grid perfectly
    minSide = Math.min(innerWidth,innerHeight)
    cleanSize = Math.floor((minSide * 0.8)/box)*box

    //Set display size
    canvas.style.width = cleanSize + "px"
    canvas.style.height = cleanSize + "px"

    //Set internal resolution
    canvas.width = cleanSize * dpr
    canvas.height = cleanSize * dpr
    
    //Scale the drawing context
    ctx.scale(dpr,dpr)

    //Game Setup
    gridCount = cleanSize / box
    foodPos = {}
    snake = [{x: Math.floor(gridCount / 2)*box,y: Math.floor(gridCount/2)*box}]
    length = 4
    dx = 0
    dy = 0
    lastTime = 0
    gameRunning = true
    score = 0
    highScore = this.localStorage.getItem("snakeHighScore") || 0
    showScore = true
    canMove = true

    //Make snake
    for(i = 1;i < length; i++){
        snake.push({...snake[0]})
    }

    //Draw food
    function drawFood(){
        if(!foodPos.x){
            getRandomPos()
        }
        ctx.fillStyle = "rgb(200, 89, 10)"
        ctx.fillRect(foodPos.x, foodPos.y, box, box)
    }
    //Draw Snake
    function drawSnake(){
        snake.forEach(e => {
            ctx.fillStyle = "rgb(40,200,10)"
            if(snake[0]==e){ctx.fillStyle = "rgb(23, 166, 214)"}
            else if(snake.at(-1)==e){ctx.fillStyle = "rgb(25, 218, 45)"}
            ctx.fillRect(e.x, e.y, box, box)
        });
    }
    //Random pos for food
    function getRandomPos(){

        const gridColumns = Math.floor(canvas.width/(box*dpr))
        const gridRows = Math.floor(canvas.height/(box*dpr))
        newFoodPos = {}
        onSnake = false
        do{
            newFoodPos.x = Math.floor(Math.random()*gridColumns)*box
            newFoodPos.y = Math.floor(Math.random()*gridRows)*box
            onSnake = snake.some(segment => {
                return segment.x === newFoodPos.x && segment.y === newFoodPos.y
            })
        }while(onSnake)
        foodPos = newFoodPos
    }
    //Starting the Game
    function main(){
        if(!gameRunning) return
        requestAnimationFrame(main)
        currentTime = performance.now()
        const deltaTime = currentTime - lastTime
        if(deltaTime < speed) return
        lastTime = currentTime
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        move(dx,dy)
        if (dx !== 0 || dy !== 0) {
            if (checkCollision()) {
                score++
                snake.push({...snake.at(-1)})
            }
        }
        canMove = true
        drawSnake()
        drawFood()
        drawHUD()
    }
    requestAnimationFrame(main)
    // Collision check
    function checkCollision(){
        const limit = cleanSize
        //Wall collision check
        if (
        snake[0].x < 0 ||
        snake[0].y < 0 ||
        snake[0].x >= limit ||
        snake[0].y >= limit
        ) {
            gameOver()
        }
        //Self-collision check
        for (let i = 3; i < snake.length; i++) {
        if (snake[0].x === snake[i].x && snake[0].y === snake[i].y) {
            gameOver()
        }}
        //Food collision check
        if(snake[0].x == foodPos.x && snake[0].y == foodPos.y){
            foodPos = {}
            return true
        }
        return false
    }
    //Movement for snake
    function move(x,y){
        snake.unshift({x: snake[0].x+x,y: snake[0].y+y})
        snake.pop()
    }
    //Checking movement keys
    addEventListener('keydown',(e)=>{
        console.log(e.key)
        switch(e.key){
            case 'h':
                showScore = !showScore
                break
            case 'a':case 'ArrowLeft':
                if(!canMove) break
                if(dx == 0){dx = -box,dy = 0}
                canMove = false
                break
            case 'w':case 'ArrowUp':
                if(!canMove) break
                if(dy == 0){dx = 0,dy = -box}
                canMove = false
                break
            case 's':case 'ArrowDown':
                if(!canMove) break
                if(dy == 0){dx = 0,dy = box}
                canMove = false
                break
            case 'd':case 'ArrowRight':
                if(!canMove) break
                if(dx == 0){dx = box,dy = 0}
                canMove = false
                break           
        }
    })
    //Gameover
    function gameOver(){
        gameRunning = false
        if(score > highScore){
            highScore = score
            localStorage.setItem("snakeHighScore", highScore)
        }
        const replay = confirm(`💀 Game Over!\n\n` +
                               `Score: ${score}\n` +
                               `High Score: ${highScore}\n\n` +
                               `Play again?`
            )
        if(replay){
            location.reload()
        }
    }
    //Show score on canvas
    function drawHUD(){
        if (!showScore) return

        ctx.save()
        ctx.font = "bold 18px monospace"
        ctx.fillStyle = "white"
        ctx.textBaseline = "top"

        const padding = 8

        // Score (top-left)
        ctx.fillText(`Score: ${score}`, padding, padding)

        // High Score (top-right)
        const text = `High: ${highScore}`
        const textWidth = ctx.measureText(text).width
        ctx.fillText(text, cleanSize - textWidth - padding, padding)

        ctx.restore()
    }


}