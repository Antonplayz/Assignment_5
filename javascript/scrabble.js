$(document).ready(function () {
    var hand = new Array(7).fill(null);
    display_score(0);
    refresh_tiles(7, true);
    $("#submit_button").click(tally_score);
    $("#refresh_button").click(function() {
        refresh_tiles(7, true);
    });
    $("#restart_button").click(restart_game);

   $(".board_slot, .hand_slot").droppable({
        accept: ".tile",
        drop: function(event, ui) {
            if ($(this).find("img").length > 0 && !$(this).find("img").is(ui.draggable)) {
                ui.draggable.draggable('option', 'revert', true);
                return;
            }
            
            if ($(this).hasClass("board_slot")) {
                let tile = ui.draggable;
                
                let tilesOnBoard = 0;
                $(".board_slot img").each(function() {
                    if (!$(this).is(tile)) {
                        tilesOnBoard++;
                    }
                });
                
                if (tilesOnBoard > 0) {
                    let dropIndex = $(".board_slot").index($(this));
                    
                    let occupiedSlots = [];
                    $(".board_slot").each(function(i) {
                        let img = $(this).find("img");
                        if (img.length > 0 && !img.is(tile)) {
                            occupiedSlots.push(i);
                        }
                    });
                    occupiedSlots.push(dropIndex);
                    occupiedSlots.sort((a, b) => a - b);
                    
                    let hasGaps = false;
                    for (let i = 0; i < occupiedSlots.length - 1; i++) {
                        if (occupiedSlots[i + 1] - occupiedSlots[i] > 1) {
                            hasGaps = true;
                            break;
                        }
                    }
                    
                    if (hasGaps) {
                        ui.draggable.draggable('option', 'revert', true);
                        return;
                    }
                }
            }
            
            let tile = ui.draggable;
            let oldParent = tile.parent();
            
            if (oldParent.hasClass("hand_slot")) {
                let oldIndex = $(".hand_slot").index(oldParent);
                hand[oldIndex] = null;
            }
            
            $(this).append(tile);
            tile.css({top: 0, left: 0, position: 'relative'});
            tile.draggable('option', 'revert', 'invalid');
        }
    });


    

    function refresh_tiles(numtiles, rep_all) {
        for (let i = 0; i < 7; i++) {
            let total_tiles = 0;
            if ((rep_all || !hand[i]) && numtiles > 0) {
                for (let letter in ScrabbleTiles) {
                    total_tiles += ScrabbleTiles[letter]["number-remaining"];
                }
                if (total_tiles == 0) {
                    break;
                }
                
                let num = Math.floor(Math.random() * total_tiles);

                let cum = 0;

                for (let letter in ScrabbleTiles) {
                    cum += ScrabbleTiles[letter]["number-remaining"];

                    if (num < cum) {
                        ScrabbleTiles[letter]["number-remaining"]--;
                        hand[i] = letter;
                        break;
                    }
                }
            
                numtiles--;
            }
        }
        for (const letter of hand) {
            ScrabbleTiles[letter]["number-remaining"]++;
        }
        render_hand();
    }


    function render_hand() {
        $(".hand .hand_slot").each( function(i) {
            let letter = hand[i];
            
            if (letter == "_") {
                letter = "Blank";
            }

            $(this).empty();

            if(letter) {
                let image = $("<img>")
                    .addClass("tile")
                    .attr("src", `graphics_data/Scrabble_Tiles/Scrabble_Tile_${letter}.jpg`)
                    .attr("data-letter", letter)
                $(this).append(image);

                image.draggable({
                    revert: "invalid",
                    containment: "body",
                    cursor: "move"
                });
            }
        });
    }

    function tally_score() {
        let score = 0;
        let double_word = false;
        let num_letters = 0;
        $(".board_slots .board_slot").each( function(i) {
            let modifier = 1;
            let image = $(this).find("img");
            if (image.length > 0) {
                if ($(this).attr("data-type") == "double_letter") {
                    modifier *= 2;
                } else if ($(this).attr("data-type") == "double_word") {
                    double_word = true;
                }
                
                let letter = image.attr("data-letter");
                if (letter == "Blank") {
                    letter = "_";
                }
                score += ScrabbleTiles[letter]["value"] * modifier;
                ScrabbleTiles[letter]["number-remaining"]--;
                num_letters++;
            }
        });
        
        $(".board_slot img").remove();

        $(".hand_slot").each(function(i) {
           if ($(this).find("img").length === 0) {
               hand[i] = null;
           }
       });
        
        if(double_word) {
            score *= 2;
        }
        refresh_tiles(num_letters, false)
        display_score(score);
    }

    function display_score(score) {
        let current_score = parseInt($("#scoreval").text()) || 0;
        $("#scoreval").text(current_score + score);
    }

    function restart_game() {
        for (let letter in ScrabbleTiles) {
            ScrabbleTiles[letter]["number-remaining"] = ScrabbleTiles[letter]["original-distribution"];
        }

        $(".board_slot img").remove();
        $(".hand_slot img").remove();

        $("#scoreval").text(0);
        hand = new Array(7).fill(null);
        refresh_tiles(7, true);
    }

});