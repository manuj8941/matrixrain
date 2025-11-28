            const canvas = document.getElementById( "matrix" );
            const ctx = canvas.getContext( "2d" );

            let width = window.innerWidth;
            let height = window.innerHeight;
            canvas.width = width;
            canvas.height = height;

            // === Character sets ===
            const devanagariChars = "अआइईउऊएऐओऔकखगघचछजझटठडढणतथदधनपफबभमयररलवशषसहज्ञश्र".split( "" );
            const emojiChars = [ "💻", "👾", "⚡", "🔥", "☠", "🔓", "🔐", "🧠", "🛰", "📡", "🎛", "📟", "📶", "🕵", "🧬" ];
            const hackerChars = "01<>[]{}#$%^&*+=-_/\\|".split( "" );

            let charPool = devanagariChars.concat( emojiChars, hackerChars );

            function randomChar ()
            {
                return charPool[ Math.floor( Math.random() * charPool.length ) ];
            }

            // === Matrix rain configuration ===
            let fontSize = 18;
            let columns = Math.floor( width / fontSize );
            let drops = new Array( columns ).fill( 0 ); // float positions (in rows)
            let speedFactor = 1.3; // base speed multiplier

            // Explosion particles
            let particles = [];

            function resizeCanvas ()
            {
                width = window.innerWidth;
                height = window.innerHeight;
                canvas.width = width;
                canvas.height = height;
                columns = Math.floor( width / fontSize );
                drops = new Array( columns ).fill( 0 );
            }

            window.addEventListener( "resize", resizeCanvas );

            // === Speed control ===
            const speedSlider = document.getElementById( "speedSlider" );
            const speedValue = document.getElementById( "speedValue" );

            speedSlider.addEventListener( "input", () =>
            {
                speedFactor = parseFloat( speedSlider.value );
                speedValue.textContent = speedFactor.toFixed( 1 ) + "x";
            } );

            // === Sounds ===
            function setupSoundToggle ( checkboxId, audioId, volume = 0.5 )
            {
                const checkbox = document.getElementById( checkboxId );
                const audio = document.getElementById( audioId );
                if ( !checkbox || !audio ) return;

                checkbox.addEventListener( "change", async () =>
                {
                    try
                    {
                        if ( checkbox.checked )
                        {
                            audio.volume = volume;
                            await audio.play(); // user interaction from checkbox click
                        } else
                        {
                            audio.pause();
                            audio.currentTime = 0;
                        }
                    } catch ( e )
                    {
                        // Autoplay blocked or missing file; just ignore.
                        console.warn( "Audio play error:", e );
                    }
                } );
            }

            setupSoundToggle( "typingSound", "typingAudio", 0.6 );
            setupSoundToggle( "rainSound", "rainAudio", 0.4 );
            setupSoundToggle( "humSound", "humAudio", 0.3 );

            // === Explosion logic ===
            function createExplosion ( x, y )
            {
                const count = 90;
                for ( let i = 0; i < count; i++ )
                {
                    const angle = Math.random() * Math.PI * 2;
                    const speed = 1 + Math.random() * 4; // pixel per frame
                    const life = 25 + Math.random() * 30;
                    particles.push( {
                        x,
                        y,
                        vx: Math.cos( angle ) * speed,
                        vy: Math.sin( angle ) * speed,
                        life,
                        maxLife: life,
                        char: randomChar()
                    } );
                }
            }

            canvas.addEventListener( "mousedown", ( e ) =>
            {
                const rect = canvas.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                createExplosion( x, y );
            } );

            canvas.addEventListener( "touchstart", ( e ) =>
            {
                const touch = e.touches[ 0 ];
                const rect = canvas.getBoundingClientRect();
                const x = touch.clientX - rect.left;
                const y = touch.clientY - rect.top;
                createExplosion( x, y );
            }, { passive: true } );

            // === Draw loop ===
            function draw ()
            {
                // Slightly transparent black to create trail effect
                ctx.fillStyle = "rgba(0, 0, 0, 0.08)";
                ctx.fillRect( 0, 0, width, height );

                ctx.font = fontSize + "px Consolas, 'Courier New', monospace";

                // Matrix rain characters
                for ( let i = 0; i < columns; i++ )
                {
                    const x = i * fontSize;
                    const y = drops[ i ] * fontSize;

                    const text = randomChar();

                    // Brighter for "head", slightly variable color for depth
                    if ( Math.random() > 0.96 )
                    {
                        ctx.fillStyle = "#c3ffd8";
                    } else
                    {
                        ctx.fillStyle = "#00ff90";
                    }
                    ctx.fillText( text, x, y );

                    if ( y > height && Math.random() > 0.975 )
                    {
                        drops[ i ] = 0;
                    }

                    drops[ i ] += 0.9 * speedFactor;
                }

                // Explosion particles render
                ctx.save();
                for ( const p of particles )
                {
                    const alpha = p.life / p.maxLife;
                    ctx.globalAlpha = alpha;
                    ctx.fillStyle = "#00ff90";
                    ctx.fillText( p.char, p.x, p.y );

                    p.x += p.vx;
                    p.y += p.vy;
                    p.life -= 1;
                }
                ctx.restore();

                // Remove dead particles
                particles = particles.filter( p => p.life > 0 );

                requestAnimationFrame( draw );
            }

            // Start
            draw();
     