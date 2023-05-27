const loader = {
    deactivate: function(){
        document.getElementById("loader").style.display = "none";
        document.getElementById("dataviz").style.display = "block";
    },

    activate: function(){
        document.getElementById("loader").style.display = "block";
        document.getElementById("dataviz").style.display = "none";
    }
}