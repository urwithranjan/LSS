var sess_pollInterval = 60000;
var sess_expirationMinutes;
var sess_warningMinutes;
var sess_intervalID;
var sess_lastActivity;

var userProfileData = localStorageService.get(lsUsrPData);
var envData = getCurrentEnvData();
if (envData && userProfileData && !sess_intervalID) {
    var sessionTimeout = envData.SessionTimeout;
    var timeoutWarning = envData.SessionTimeoutWarning;

    initSession(sessionTimeout, timeoutWarning);
}

function initSession(expirationMinutes, warningMinutes) {
    sess_expirationMinutes = expirationMinutes
    sess_warningMinutes = warningMinutes
    sess_lastActivity = new Date();
    sessSetInterval();
}
function resetSession() {
    sess_expirationMinutes = null;
    sess_warningMinutes = null;
    sess_lastActivity = null;
    sessClearInterval();
}
function sessSetInterval() {
    if (sess_intervalID)
        clearInterval(sess_intervalID);
    sess_intervalID = setInterval('sessInterval()', sess_pollInterval);
}
function sessClearInterval() {
    clearInterval(sess_intervalID);
    sess_intervalID = null;
}
function sessUpdate() {
    sess_lastActivity = new Date();
    if (!sess_intervalID)
        sessSetInterval();
}
function sessLogOut() {
    window.location = returnFullUrl("Login");

}
function sessInterval() {
    var now = new Date();
    //get milliseconds of differneces
    var diff = now - sess_lastActivity;
    var remaining = sess_expirationMinutes - sess_warningMinutes
    //get minutes between differences
    var diffMins = (diff / 1000 / 60);
    if (diffMins >= remaining &&
        localStorageService.get("isISMLaunch") !== true &&
        window.top == window.self) {
        //warn before expiring
        //stop the timer
        sessClearInterval();
        var minuteString = 'minutes';
        if (Math.floor(sess_expirationMinutes - diffMins) <= 1) {
            minuteString = 'minute';
        }
        //prompt for attention
        var sMessage = 'Your session will expire in about ' + Math.floor(sess_expirationMinutes - diffMins) + ' ' + minuteString + ' [as of ' + now.toTimeString() + ' ]  \n\n Press OK to remain logged in or press Cancel to log off. \n\n (Unsaved data will be lost, if you press Cancel)';
        var sTitle = 'LSS Timeout Notification'
        iffMins = (diff / 1000 / 60);

        bootbox.dialog({
            message: sMessage,
            closeButton: false,
            title: sTitle,
            buttons: {
                Yes: {
                    label: "OK",
                    callback: function () {
                        now = new Date();
                        diff = now - sess_lastActivity;
                        diffMins = (diff / 1000 / 60);
                        if (diffMins > sess_expirationMinutes)
                        {
                            window.location = returnFullUrl("Login");
                        }
                        else {
                            updateTokens();
                        }
                    }
                },
                No: {
                    label: "Cancel",
                    callback: function () {
                        now = new Date();
                        diff = now - sess_lastActivity;
                        diffMins = (diff / 1000 / 60);
                        if (diffMins > sess_expirationMinutes) {
                            window.location = returnFullUrl("Login");
                        }
                        else {
                            sessLogOut();
                        }
                    }
                }
            }
        });
    }
}