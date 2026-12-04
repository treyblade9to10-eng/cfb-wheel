// FBS conferences for the 2026 season (138 teams). Team: [school, mascot, color, espnId] - logos in logos/<espnId>.png
window.CONFS = [
  { abbr: 'SEC', name: 'Southeastern Conference', p4: true, color: '#0b3b7a', teams: [
    ['Alabama','Crimson Tide','#9e1b32',333],['Arkansas','Razorbacks','#9d2235',8],['Auburn','Tigers','#0c2340',2],
    ['Florida','Gators','#0021a5',57],['Georgia','Bulldogs','#ba0c2f',61],['Kentucky','Wildcats','#0033a0',96],
    ['LSU','Tigers','#461d7c',99],['Mississippi State','Bulldogs','#660000',344],['Missouri','Tigers','#c8961d',142],
    ['Oklahoma','Sooners','#841617',201],['Ole Miss','Rebels','#14213d',145],['South Carolina','Gamecocks','#73000a',2579],
    ['Tennessee','Volunteers','#ff8200',2633],['Texas','Longhorns','#bf5700',251],['Texas A&M','Aggies','#500000',245],
    ['Vanderbilt','Commodores','#866d4b',238]]},
  { abbr: 'B1G', name: 'Big Ten Conference', p4: true, color: '#0088ce', teams: [
    ['Illinois','Fighting Illini','#e84a27',356],['Indiana','Hoosiers','#990000',84],['Iowa','Hawkeyes','#d4a900',2294],
    ['Maryland','Terrapins','#e03a3e',120],['Michigan','Wolverines','#00274c',130],['Michigan State','Spartans','#18453b',127],
    ['Minnesota','Golden Gophers','#7a0019',135],['Nebraska','Cornhuskers','#e41c38',158],['Northwestern','Wildcats','#4e2a84',77],
    ['Ohio State','Buckeyes','#bb0000',194],['Oregon','Ducks','#154733',2483],['Penn State','Nittany Lions','#041e42',213],
    ['Purdue','Boilermakers','#a8875a',2509],['Rutgers','Scarlet Knights','#cc0033',164],['UCLA','Bruins','#2d68c4',26],
    ['USC','Trojans','#990000',30],['Washington','Huskies','#4b2e83',264],['Wisconsin','Badgers','#c5050c',275]]},
  { abbr: 'ACC', name: 'Atlantic Coast Conference', p4: true, color: '#013ca6', teams: [
    ['Boston College','Eagles','#8a100b',103],['California','Golden Bears','#003262',25],['Clemson','Tigers','#f56600',228],
    ['Duke','Blue Devils','#003087',150],['Florida State','Seminoles','#782f40',52],['Georgia Tech','Yellow Jackets','#a08a4f',59],
    ['Louisville','Cardinals','#ad0000',97],['Miami','Hurricanes','#005030',2390],['NC State','Wolfpack','#cc0000',152],
    ['North Carolina','Tar Heels','#4b9cd3',153],['Pittsburgh','Panthers','#003594',221],['SMU','Mustangs','#cc0035',2567],
    ['Stanford','Cardinal','#8c1515',24],['Syracuse','Orange','#f76900',183],['Virginia','Cavaliers','#232d4b',258],
    ['Virginia Tech','Hokies','#861f41',259],['Wake Forest','Demon Deacons','#9e7e38',154]]},
  { abbr: 'B12', name: 'Big 12 Conference', p4: true, color: '#c41230', teams: [
    ['Arizona','Wildcats','#cc0033',12],['Arizona State','Sun Devils','#8c1d40',9],['Baylor','Bears','#154734',239],
    ['BYU','Cougars','#002e5d',252],['Cincinnati','Bearcats','#e00122',2132],['Colorado','Buffaloes','#a8915b',38],
    ['Houston','Cougars','#c8102e',248],['Iowa State','Cyclones','#a71930',66],['Kansas','Jayhawks','#0051ba',2305],
    ['Kansas State','Wildcats','#512888',2306],['Oklahoma State','Cowboys','#ff7300',197],['TCU','Horned Frogs','#4d1979',2628],
    ['Texas Tech','Red Raiders','#cc0000',2641],['UCF','Knights','#a3873a',2116],['Utah','Utes','#be0000',254],
    ['West Virginia','Mountaineers','#002855',277]]},
  { abbr: 'P12', name: 'Pac-12 Conference', p4: false, color: '#004b91', teams: [
    ['Boise State','Broncos','#0033a0',68],['Colorado State','Rams','#1e4d2b',36],['Fresno State','Bulldogs','#db0032',278],
    ['Oregon State','Beavers','#dc4405',204],['San Diego State','Aztecs','#a6192e',21],['Texas State','Bobcats','#501214',326],
    ['Utah State','Aggies','#0f2439',328],['Washington State','Cougars','#981e32',265]]},
  { abbr: 'AAC', name: 'American Conference', p4: false, color: '#1f3a6e', teams: [
    ['Army','Black Knights','#a8915b',349],['Charlotte','49ers','#046a38',2429],['East Carolina','Pirates','#592a8a',151],
    ['Florida Atlantic','Owls','#003366',2226],['Memphis','Tigers','#003087',235],['Navy','Midshipmen','#00205b',2426],
    ['North Texas','Mean Green','#00853e',249],['Rice','Owls','#00205b',242],['South Florida','Bulls','#006747',58],
    ['Temple','Owls','#9d2235',218],['Tulane','Green Wave','#006747',2655],['Tulsa','Golden Hurricane','#002d72',202],
    ['UAB','Blazers','#1e6b52',5],['UTSA','Roadrunners','#0c2340',2636]]},
  { abbr: 'MWC', name: 'Mountain West Conference', p4: false, color: '#5b6770', teams: [
    ['Air Force','Falcons','#003087',2005],['Hawaii','Rainbow Warriors','#024731',62],['Nevada','Wolf Pack','#003366',2440],
    ['New Mexico','Lobos','#ba0c2f',167],['North Dakota State','Bison','#0a5640',2449],['Northern Illinois','Huskies','#ba0c2f',2459],
    ['San Jose State','Spartans','#0055a2',23],['UNLV','Rebels','#cf0a2c',2439],['UTEP','Miners','#ff8200',2638],
    ['Wyoming','Cowboys','#492f24',2751]]},
  { abbr: 'SBC', name: 'Sun Belt Conference', p4: false, color: '#d4a017', teams: [
    ['App State','Mountaineers','#222222',2026],['Arkansas State','Red Wolves','#cc092f',2032],['Coastal Carolina','Chanticleers','#006f71',324],
    ['Georgia Southern','Eagles','#011e41',290],['Georgia State','Panthers','#0039a6',2247],['James Madison','Dukes','#450084',256],
    ['Louisiana','Ragin\' Cajuns','#ce181e',309],['Louisiana Tech','Bulldogs','#002f8b',2348],['ULM','Warhawks','#800029',2433],
    ['Marshall','Thundering Herd','#00a03c',276],['Old Dominion','Monarchs','#003057',295],['South Alabama','Jaguars','#00205b',6],
    ['Southern Miss','Golden Eagles','#c98a00',2572],['Troy','Trojans','#8a2432',2653]]},
  { abbr: 'MAC', name: 'Mid-American Conference', p4: false, color: '#006a4e', teams: [
    ['Akron','Zips','#041e42',2006],['Ball State','Cardinals','#ba0c2f',2050],['Bowling Green','Falcons','#fe5000',189],
    ['Buffalo','Bulls','#005bbb',2084],['Central Michigan','Chippewas','#6a0032',2117],['Eastern Michigan','Eagles','#046a38',2199],
    ['Kent State','Golden Flashes','#002664',2309],['Miami (OH)','RedHawks','#c3142d',193],['Ohio','Bobcats','#00694e',195],
    ['Sacramento State','Hornets','#043927',16],['Toledo','Rockets','#15397f',2649],['UMass','Minutemen','#881c1c',113],
    ['Western Michigan','Broncos','#6c4023',2711]]},
  { abbr: 'CUSA', name: 'Conference USA', p4: false, color: '#7a1f2b', teams: [
    ['Delaware','Blue Hens','#00539f',48],['FIU','Panthers','#081e3f',2229],['Jacksonville State','Gamecocks','#cc0000',55],
    ['Kennesaw State','Owls','#b8860b',338],['Liberty','Flames','#0a254e',2335],['Middle Tennessee','Blue Raiders','#0066cc',2393],
    ['Missouri State','Bears','#5e0009',2623],['New Mexico State','Aggies','#8c0b42',166],['Sam Houston','Bearkats','#f76800',2534],
    ['Western Kentucky','Hilltoppers','#c60c30',98]]},
  { abbr: 'IND', name: 'FBS Independents', p4: true, color: '#3a3f47', teams: [
    ['Notre Dame','Fighting Irish','#0c2340',87],['UConn','Huskies','#000e2f',41]]}
];
