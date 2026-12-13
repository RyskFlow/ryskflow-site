(function(){
var hd=document.querySelector('.rf-hd');if(!hd)return;
var bg=hd.querySelector('.rf-burger');
if(bg)bg.addEventListener('click',function(){var o=hd.classList.toggle('menu');bg.setAttribute('aria-expanded',o)});
hd.querySelectorAll('.rf-ni>button').forEach(function(b){b.addEventListener('click',function(e){var p=b.parentElement,o=p.classList.contains('open');hd.querySelectorAll('.rf-ni').forEach(function(x){x.classList.remove('open')});if(!o)p.classList.add('open');b.setAttribute('aria-expanded',!o);e.stopPropagation()})});
document.addEventListener('click',function(e){if(!hd.contains(e.target))hd.querySelectorAll('.rf-ni').forEach(function(x){x.classList.remove('open')})});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){hd.classList.remove('menu');hd.querySelectorAll('.rf-ni').forEach(function(x){x.classList.remove('open')})}});
})();
