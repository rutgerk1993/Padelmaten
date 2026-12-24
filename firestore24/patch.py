"""Apply a narrow, fail-closed change to the user's existing rules. No network."""
from pathlib import Path
import sys
def patch(src):
    if 'function prefsValid25(' in src: raise ValueError('24.1 already present; do not reapply')
    def one(a,b):
        nonlocal src
        if src.count(a)!=1: raise ValueError('Base rules differ: '+a[:100])
        src=src.replace(a,b,1)
    one('    function validProfile(d) {','    function validProfile(d) {')
    one("'nameKey','archived','preferredDays','favoriteClubs'])","'nameKey','archived','preferredDays','favoriteClubs','playPrefs25','confirmationLedger25'])")
    one('&& d.active is bool && d.availability is map && d.availability.size() <= 120','&& d.active is bool && d.availability is map && d.availability.size() <= 120 && profileValid25(d)')
    one("'notifications','preferredDays','favoriteClubs'])","'notifications','preferredDays','favoriteClubs','playPrefs25','confirmationLedger25'])")
    one("'historyRoster','tikkie'])","'historyRoster','tikkie','confirmed25','guests25','proposal25','bookedRoster25'])")
    one('&& payLink(d) && d.price is number','&& newMatchFields25(d) && payLink(d) && d.price is number')
    one('    function validHistoryRoster(r) {',Path(__file__).with_name('helpers.rules').read_text()+'\n    function validHistoryRoster(r) {')
    one("'cancelled','maybeSignups','second'])\n        && d.keys().hasAll","'cancelled','maybeSignups','second','guests25','confirmed25','proposal25','bookedRoster25'])\n        && d.keys().hasAll")
    one('&& publicSecondMatches(m, d.second);','''&& d.get('guests25',{}) == m.get('guests25',{})
        && d.get('confirmed25',{}) == m.get('confirmed25',{})
        && d.get('proposal25',{}) == m.get('proposal25',{})
        && d.get('bookedRoster25',[]) == m.get('bookedRoster25',[])
        && publicSecondMatches(m, d.second);''')
    a='''          && (admin(gid) || (matchId == 'day-' + request.resource.data.date && regularCreate(request.resource.data)));
        allow update: if member(gid) && validMatch(request.resource.data)
          && (admin(gid)
            || (resource.data.cancelled == false &&
              ((request.resource.data.diff(resource.data).affectedKeys().hasOnly(['signups','maybeSignups'])
                && ownSignup(request.resource.data))
              || bookingUpdate(request.resource.data) || secondUpdate(request.resource.data) || attendanceUpdate(request.resource.data))));'''
    b='''          && emptyNew25(request.resource.data)
          && (admin(gid) || (matchId == 'day-' + request.resource.data.date && regularCreate(request.resource.data)));
        allow update: if member(gid) && validMatch(request.resource.data)
          && (adminPlanning25(gid,request.resource.data)
            || (resource.data.cancelled == false &&
              (ownPlanning25(request.resource.data) || proposalUpdate25(request.resource.data)
              || firstBooking25(request.resource.data) || secondBooking25(request.resource.data)
              || replacement25(request.resource.data) || attendanceUpdate(request.resource.data))));'''
    one(a,b)
    # Never permit settled offset rollback via administrator bypass.
    one("allow delete: if admin(gid) || (member(gid) && resource.data.state == 'ask'\n          && request.auth.uid in [resource.data.booker,resource.data.payer]);","allow delete: if member(gid) && resource.data.state == 'ask'\n          && (admin(gid) || request.auth.uid in [resource.data.booker,resource.data.payer]);")
    return src
if __name__=='__main__':
    Path(sys.argv[2]).write_text(patch(Path(sys.argv[1]).read_text()))
