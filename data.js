// FBS conferences for the 2026 season (138 teams). Team: [school, mascot, color]
window.CONFS = [
  { abbr: 'SEC', name: 'Southeastern Conference', p4: true, color: '#0b3b7a', teams: [
    ['Alabama','Crimson Tide','#9e1b32'],['Arkansas','Razorbacks','#9d2235'],['Auburn','Tigers','#0c2340'],
    ['Florida','Gators','#0021a5'],['Georgia','Bulldogs','#ba0c2f'],['Kentucky','Wildcats','#0033a0'],
    ['LSU','Tigers','#461d7c'],['Mississippi State','Bulldogs','#660000'],['Missouri','Tigers','#c8961d'],
    ['Oklahoma','Sooners','#841617'],['Ole Miss','Rebels','#14213d'],['South Carolina','Gamecocks','#73000a'],
    ['Tennessee','Volunteers','#ff8200'],['Texas','Longhorns','#bf5700'],['Texas A&M','Aggies','#500000'],
    ['Vanderbilt','Commodores','#866d4b']]},
  { abbr: 'B1G', name: 'Big Ten Conference', p4: true, color: '#0088ce', teams: [
    ['Illinois','Fighting Illini','#e84a27'],['Indiana','Hoosiers','#990000'],['Iowa','Hawkeyes','#d4a900'],
    ['Maryland','Terrapins','#e03a3e'],['Michigan','Wolverines','#00274c'],['Michigan State','Spartans','#18453b'],
    ['Minnesota','Golden Gophers','#7a0019'],['Nebraska','Cornhuskers','#e41c38'],['Northwestern','Wildcats','#4e2a84'],
    ['Ohio State','Buckeyes','#bb0000'],['Oregon','Ducks','#154733'],['Penn State','Nittany Lions','#041e42'],
    ['Purdue','Boilermakers','#a8875a'],['Rutgers','Scarlet Knights','#cc0033'],['UCLA','Bruins','#2d68c4'],
    ['USC','Trojans','#990000'],['Washington','Huskies','#4b2e83'],['Wisconsin','Badgers','#c5050c']]},
  { abbr: 'ACC', name: 'Atlantic Coast Conference', p4: true, color: '#013ca6', teams: [
    ['Boston College','Eagles','#8a100b'],['California','Golden Bears','#003262'],['Clemson','Tigers','#f56600'],
    ['Duke','Blue Devils','#003087'],['Florida State','Seminoles','#782f40'],['Georgia Tech','Yellow Jackets','#a08a4f'],
    ['Louisville','Cardinals','#ad0000'],['Miami','Hurricanes','#005030'],['NC State','Wolfpack','#cc0000'],
    ['North Carolina','Tar Heels','#4b9cd3'],['Pittsburgh','Panthers','#003594'],['SMU','Mustangs','#cc0035'],
    ['Stanford','Cardinal','#8c1515'],['Syracuse','Orange','#f76900'],['Virginia','Cavaliers','#232d4b'],
    ['Virginia Tech','Hokies','#861f41'],['Wake Forest','Demon Deacons','#9e7e38']]},
  { abbr: 'Big 12', name: 'Big 12 Conference', p4: true, color: '#c41230', teams: [
    ['Arizona','Wildcats','#cc0033'],['Arizona State','Sun Devils','#8c1d40'],['Baylor','Bears','#154734'],
    ['BYU','Cougars','#002e5d'],['Cincinnati','Bearcats','#e00122'],['Colorado','Buffaloes','#a8915b'],
    ['Houston','Cougars','#c8102e'],['Iowa State','Cyclones','#a71930'],['Kansas','Jayhawks','#0051ba'],
    ['Kansas State','Wildcats','#512888'],['Oklahoma State','Cowboys','#ff7300'],['TCU','Horned Frogs','#4d1979'],
    ['Texas Tech','Red Raiders','#cc0000'],['UCF','Knights','#a3873a'],['Utah','Utes','#be0000'],
    ['West Virginia','Mountaineers','#002855']]},
  { abbr: 'Pac-12', name: 'Pac-12 Conference', p4: false, color: '#004b91', teams: [
    ['Boise State','Broncos','#0033a0'],['Colorado State','Rams','#1e4d2b'],['Fresno State','Bulldogs','#db0032'],
    ['Oregon State','Beavers','#dc4405'],['San Diego State','Aztecs','#a6192e'],['Texas State','Bobcats','#501214'],
    ['Utah State','Aggies','#0f2439'],['Washington State','Cougars','#981e32']]},
  { abbr: 'AAC', name: 'American Conference', p4: false, color: '#1f3a6e', teams: [
    ['Army','Black Knights','#a8915b'],['Charlotte','49ers','#046a38'],['East Carolina','Pirates','#592a8a'],
    ['Florida Atlantic','Owls','#003366'],['Memphis','Tigers','#003087'],['Navy','Midshipmen','#00205b'],
    ['North Texas','Mean Green','#00853e'],['Rice','Owls','#00205b'],['South Florida','Bulls','#006747'],
    ['Temple','Owls','#9d2235'],['Tulane','Green Wave','#006747'],['Tulsa','Golden Hurricane','#002d72'],
    ['UAB','Blazers','#1e6b52'],['UTSA','Roadrunners','#0c2340']]},
  { abbr: 'MW', name: 'Mountain West Conference', p4: false, color: '#5b6770', teams: [
    ['Air Force','Falcons','#003087'],['Hawaii','Rainbow Warriors','#024731'],['Nevada','Wolf Pack','#003366'],
    ['New Mexico','Lobos','#ba0c2f'],['North Dakota State','Bison','#0a5640'],['Northern Illinois','Huskies','#ba0c2f'],
    ['San Jose State','Spartans','#0055a2'],['UNLV','Rebels','#cf0a2c'],['UTEP','Miners','#ff8200'],
    ['Wyoming','Cowboys','#492f24']]},
  { abbr: 'SBC', name: 'Sun Belt Conference', p4: false, color: '#d4a017', teams: [
    ['App State','Mountaineers','#222222'],['Arkansas State','Red Wolves','#cc092f'],['Coastal Carolina','Chanticleers','#006f71'],
    ['Georgia Southern','Eagles','#011e41'],['Georgia State','Panthers','#0039a6'],['James Madison','Dukes','#450084'],
    ['Louisiana','Ragin\' Cajuns','#ce181e'],['Louisiana Tech','Bulldogs','#002f8b'],['ULM','Warhawks','#800029'],
    ['Marshall','Thundering Herd','#00a03c'],['Old Dominion','Monarchs','#003057'],['South Alabama','Jaguars','#00205b'],
    ['Southern Miss','Golden Eagles','#c98a00'],['Troy','Trojans','#8a2432']]},
  { abbr: 'MAC', name: 'Mid-American Conference', p4: false, color: '#006a4e', teams: [
    ['Akron','Zips','#041e42'],['Ball State','Cardinals','#ba0c2f'],['Bowling Green','Falcons','#fe5000'],
    ['Buffalo','Bulls','#005bbb'],['Central Michigan','Chippewas','#6a0032'],['Eastern Michigan','Eagles','#046a38'],
    ['Kent State','Golden Flashes','#002664'],['Miami (OH)','RedHawks','#c3142d'],['Ohio','Bobcats','#00694e'],
    ['Sacramento State','Hornets','#043927'],['Toledo','Rockets','#15397f'],['UMass','Minutemen','#881c1c'],
    ['Western Michigan','Broncos','#6c4023']]},
  { abbr: 'CUSA', name: 'Conference USA', p4: false, color: '#7a1f2b', teams: [
    ['Delaware','Blue Hens','#00539f'],['FIU','Panthers','#081e3f'],['Jacksonville State','Gamecocks','#cc0000'],
    ['Kennesaw State','Owls','#b8860b'],['Liberty','Flames','#0a254e'],['Middle Tennessee','Blue Raiders','#0066cc'],
    ['Missouri State','Bears','#5e0009'],['New Mexico State','Aggies','#8c0b42'],['Sam Houston','Bearkats','#f76800'],
    ['Western Kentucky','Hilltoppers','#c60c30']]},
  { abbr: 'IND', name: 'FBS Independents', p4: true, color: '#3a3f47', teams: [
    ['Notre Dame','Fighting Irish','#0c2340'],['UConn','Huskies','#000e2f']]}
];
