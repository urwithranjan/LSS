const msalConfig = {
    auth: {
        clientId: syncOutlookEvent.clientId,        
        redirectUri: syncOutlookEvent.redirectUri,
        authority: "https://login.microsoftonline.com/organizations",
    },
    cache: {
        cacheLocation: "sessionStorage",
        storeAuthStateInCookie: false,
    },
    system: {
        loggerOptions: {
            loggerCallback: (level, message, containsPii) => {
                if (containsPii) {
                    return;
                }
                switch (level) {
                    case msal.LogLevel.Error:
                        console.error(message);
                        return;
                    case msal.LogLevel.Info:
                        console.info(message);
                        return;
                    case msal.LogLevel.Verbose:
                        console.debug(message);
                        return;
                    case msal.LogLevel.Warning:
                        console.warn(message);
                        return;
                }
            }
        }
    }
};


const loginRequest = {
    scopes: ["User.Read", "Calendars.ReadWrite"]
};


const tokenRequest = {
    scopes: ["User.Read", "Calendars.Read"],
    forceRefresh: false
};

const myMSALObj = new msal.PublicClientApplication(msalConfig);

let username = "";
const graphConfig = {
    graphMeEndpoint: "https://graph.microsoft.com/v1.0/me",
    graphMailEndpoint: "https://graph.microsoft.com/v1.0/me/messages"
};
function getAzureToken() {
    if (syncOutlookEvent.IsOutlookEventSync) {
        var _token = getTokenFromSession();
        return _token;        
    }    
    else {
        return ""
    }
}

getTokenFromSession = async () => {  
    var jsondata = JSON.parse(localStorage.getItem("CSC.LSSAzureToken"));
    if (jsondata === null) {
        return "";
    }        
    else {        
        if (jsondata.accessToken === null) {
            return "";
        }
        else {
            var jwt = jsondata.accessToken;
            var payload = JSON.parse(atob(jwt.split('.')[1]));
            if (payload.exp != undefined && payload.exp > (new Date().getTime() + 1) / 1000) {
                return jwt;
            }
            else {
                return "";
            }
        }
    }
}