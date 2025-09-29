/* 
* Project: Legal Solutions Suite
* Filename: LssCommon.js
* Description: 
* Copyright ©2016 Computer Sciences Corporation. All rights reserved.
*/
var refreshTokenCall = null;
var CommonLabels;
var timers = {};

$.ajaxSetup({ cache: true });

$.ajaxPrefilter(function (options) {
    if (!options.beforeSend) {
        options.beforeSend = function (xhr) {
            if (performanceDebugging) {
                console.log(options.url + ": start")
                if (timers[options.url])
                    console.log("Invalid timing usage.  A label cannot be used multiple times concurrently.  Data will not be accurate.");
                timers[options.url] = performance.now();
            }
            var userProfileData = localStorageService.get(lsUsrPData);
            if (userProfileData !== undefined && userProfileData !== null) {
                if (options.url != tokenFromCognitoAPI)
                    xhr.setRequestHeader('Authorization', "Bearer " + userProfileData.Token);

                if (IsEncodeingOfAPIurl == true) {
                    if (options.url.indexOf('API') > 0 && options.url.indexOf('token') < 0 && options.url.toString().indexOf('?') > 0) {
                        options.url = options.url.substring(0, options.url.toString().indexOf('?') + 1) +
                        encodeURIComponent(options.url.substring(options.url.toString().indexOf('?') + 1, options.url.toString().length));
                    }
                }
                var vlfLoginStatus = localStorageService.get("lfLoginStatus");
                if (vlfLoginStatus == "NotCompleted") {
                    if (options.url.indexOf('API') > 0 && options.url.indexOf('getvisiblepages') > 0) {
                        redirectToLogin();
                    }
                }
            }
        }
    }
    if (performanceDebugging) {
        var originalSuccess = options.success;
        options.success = function (data) {
            console.log(options.url + ": end")
            if (!timers[options.url])
                console.log("Invalid timing usage.  Cannot end a timer before it starts.  Data may not be accurate");
            console.log(options.url + ": " + (performance.now() - timers[options.url]));
            delete timers[options.url];
            if (typeof originalSuccess === "function") {
                originalSuccess(data);
            }
        };
    }

    var originalError = options.error;
    options.error = function (response) {
        //if (response.status == 401 && localStorageService.get(lsUsrPData).Token != null && isExpiredToken()) {
        if (isExpiredToken(response) &&
            localStorageService.get(lsUsrPData) &&
            localStorageService.get(lsUsrPData).Token != null &&
            options.url.indexOf("getvisiblepages") == -1 /*LSS-7633-Added check so that, first login attempt from SAML does not fail.*/
            ) {
            refreshTokenCall(options);
        }
        else if (response.status == 401 &&
            localStorageService.get(lsUsrPData) &&
            options.url.indexOf("getvisiblepages") == -1 /*LSS-7633-Added check so that, first login attempt from SAML does not fail.*/
            ) {
            //window.location = returnFullUrl("Login") + (window.location.hash != "" ? "?ReturnUrl=" + window.location.hash : "");
            redirectToLogin();
        }
        else if (typeof originalError === "function") {
            originalError(response);
        }
    }

    function isExpiredToken(response) {
        if (response.status == 401 && response.responseJSON && response.responseJSON.Message.indexOf("token is expired") != -1)
            return true;
        //let token = localStorageService.get(lsUsrPData).Token;
        //let exp = JSON.parse(atob(token.split('.')[1])).exp;
        //return Date.now() >= exp * 1000;
    }

    function refreshTokenCall(options) {
        var RefreshToken = localStorageService.get(lsUsrPData).RefreshToken;
        //let Token = localStorageService.get(lsUsrPData).Token;

        if (apiConfig.IsCognito != true) {
            localStorageService.get(lsUsrPData).RefreshToken = null;
            userProfileData.RefreshToken = null;
        }
        localStorageService.get(lsUsrPData).Token = null;
        userProfileData.Token = null;

        let refreshOptions = {
            url: tokenAPI,
            type: "POST",
            dataType: "json",
            async: false,
            cache: false,
            data: {
                refresh_token: RefreshToken,
                client_id: apiConfig.CLIENT_ID,
                grant_type: "refresh_token"
            },
            success: function (result) {
                //var userProfileData;
                if (apiConfig.IsCognito == true && apiConfig.UseCognitoSignIn == true) {
                    $.ajax({
                        url: tokenAPI,
                        dataType: "json",
                        type: "POST",
                        async: false,
                        cache: false,
                        data: {
                            //envid: envId,
                            //username: inputEmail,
                            grant_type: "refresh_token",
                            client_id: apiConfig.CLIENT_ID,
                            ssoToken: result.access_token
                            //returnUrl: retUrlVal,
                            //isRememberMe: $("#rememberme").is(":checked")
                        },
                        success: function (res) {
                            userProfileData = $.parseJSON(atob(res.id_token));
                        },
                        error: function (res) {
                            //window.location = returnFullUrl("Login") + (window.location.hash != "" ? "?ReturnUrl=" + window.location.hash : "");
                            redirectToLogin();
                        }
                    })
                }
                else
                 {
                    //userProfileData = $.parseJSON(atob(result.id_token));
                let idToken = (result.id_token).split('.')[1];
                let idTokenbase64 = idToken.replace(/-/g, '+').replace(/_/g, '/');
                let idTokenParse = JSON.parse(atob(idTokenbase64));
                userProfileData = JSON.parse(idTokenParse.User)
                }
                userProfileData.Token = result.access_token;
                apiConfig.IsCognito != true ? userProfileData.RefreshToken = result.refresh_token : userProfileData.RefreshToken = RefreshToken;
                localStorageService.add(lsUsrPData, userProfileData);
                // Extend profile as that of SecurityController
                $.ajax({
                    url: getUserProfile,
                    async: false,
                    dataType: "json",
                    cache: false,
                    data: { iEnvID: localStorageService.get(lsUsrPData).EnvId, sEmpID: localStorageService.get(lsUsrPData).EmployeeId },
                    success: function (extsuccess) {
                        var userProfileDataNew = extsuccess;
                        if (userProfileDataNew.length > 0) {
                            var userProfile = localStorageService.get(lsUsrPData);
                            $.extend(userProfile, { FirstName: userProfileDataNew[0].FirstName, LastName: userProfileDataNew[0].LastName, Locale: userProfileDataNew[0].Locale, CssThemesId: userProfileDataNew[0].CssThemesId });
                            localStorageService.add(lsUsrPData, userProfile);
                        }
                    },
                    error: function (error) {
                        //window.location = returnFullUrl("Login") + (window.location.hash != "" ? "?ReturnUrl=" + window.location.hash : "");
                        redirectToLogin();
                    }
                });
                //
                sessUpdate();
                updateCookie();
                $.ajax(options);
            },
            error: function (result) {
                //window.location = returnFullUrl("Login") + (window.location.hash != "" ? "?ReturnUrl=" + window.location.hash : "");
                redirectToLogin();
            }
        };
        if (apiConfig.IsCognito == true && apiConfig.UseCognitoSignIn == true) {
            refreshOptions.url = tokenFromCognitoAPI;
            refreshOptions.contentType = "application/x-www-form-urlencoded";
        }
        $.ajax(refreshOptions);
    }
});


//LSS-6025 - Added code to show error message, when any error occurs during call to API sendemailandaddtodocumentmanagement
$(document).ajaxError(function (event, jqxhr, settings, thrownError) {
    if ((settings.url.indexOf("sendemailandaddtodocumentmanagement") !== -1) ||
        (settings.url.indexOf("getrecapfilelocation") !== -1) ||
        (settings.url.indexOf("getnotificationfilelocation") !== -1) ||
        (settings.url.indexOf("checkInvoicePushForClient") !== -1) ||
        (settings.url.indexOf("loadinvoicerecapletter") !== -1)) {
        var message = "An error occurred while sending email. ";
        try {
            if (JSON.parse(jqxhr.responseText).ExceptionMessage != undefined) {
                message += JSON.parse(jqxhr.responseText).ExceptionMessage;
            }
        }
        catch (err) {
            message += jqxhr.responseText;
        }
        showLssMessage("Error", message, "error", false);
    }
});

//LSS-7559-Added code to refresh token in case of Kendo API calls
function CheckJWTExpirationAndIssueNewToken() {
    try{
        var jwt = localStorageService.get(lsUsrPData).Token;
        var payload = JSON.parse(atob(jwt.split('.')[1]));
        if (payload.exp != undefined && payload.exp > (new Date().getTime() + 1) / 1000) {
            return true;
        }
        else {
            $.ajax({
                url: IsThirdPartyAddDisabledAPI,
                data: {
                    iEnvId: localStorageService.get("userProfileData").EnvId,
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    return true;
                },
                error: function (result) {
                    return false;
                }
            });
        }
    }
    catch (ex) {
        null;
    }
    return true;
}


function updateTokens() {
    if (window.top != window.self)
        if (window.parent.updateTokens) {
            window.parent.updateTokens();
            return;
        }
    if (!refreshTokenCall) {
        if (!localStorageService || !localStorageService.get(lsUsrPData) || !localStorageService.get(lsUsrPData).RefreshToken) {
            //window.location = returnFullUrl("Login") + (window.location.hash != "" ? "?ReturnUrl=" + window.location.hash : "");
            redirectToLogin();
            return;
        }
        //refreshTokenCall = $.ajax({
        //    url: tokenAPI,
        //    type: "POST",
        //    dataType: "json",
        //    cache: false,
        //    data: {
        //        refresh_token: localStorageService.get(lsUsrPData).RefreshToken,
        //        grant_type: "refresh_token",
        //        client_id: "LSS7XUI",
        //        envid: localStorageService.get(lsUsrPData).EnvId,
        //        logintype: 2
        //    },
        //    success: function (result) {
        //        var userProfileData = localStorageService.get(lsUsrPData);
        //        userProfileData.RefreshToken = result.refresh_token;
        //        userProfileData.Token = result.access_token;
        //        localStorageService.add(lsUsrPData, userProfileData);
        //        refreshTokenCall = null;
        //        sessUpdate();
        //        updateCookie();
        //    },
        //    error: function (result) {
        //        refreshTokenCall = null;
        //        window.location = returnFullUrl("Login") + (window.location.hash != "" ? "?ReturnUrl=" + window.location.hash : "");
        //    }
        //})
    }

    restrictDatePickerEdit();

}

function restrictDatePickerEdit() {
    $("input[kendo-date-picker]").keypress(function (evt) {
        var keycode = evt.charCode || evt.keyCode;

        var dateLen = $('#' + this.id).val().length;
        if (dateLen >= 10) return false;

        if (keycode == 8 || keycode == 9 || (keycode >= 47 && keycode <= 57) || keycode == 46 || keycode == 37 || keycode == 39 || keycode == 191) { // 8-Backspace, 9-Tab, 48To57- 0 to 9, 46-Del, 37 & 39 - arrow keys, 191-forward slash
            return true;
        } else {
            return false;
        }
    }).contextmenu(function (evt) {
        return false;
        //}).blur(function () {
        //    var currDateField = this.id;
        //    var dateVal = $('#' + currDateField).val().trim();
        //    var inputDate = kendo.parseDate(dateVal, "MM/dd/yyyy");
        //    if (dateVal !== "" && !inputDate) {
        //        //bootbox.dialog({
        //        //    message: "Invalid date. Please enter date in MM/DD/YYYY format.",
        //        //    title: CommonLabels.Lss,
        //        //    buttons: {
        //        //        Ok: {
        //        //            label: "Ok",
        //        //            callback: function() {
        //        //                SetFocus(currDateField, 1000, 1);
        //        //            }
        //        //        }
        //        //    }
        //        //});
        //        return false;
        //    }
        //    else
        //        return true;
    });
}

var id;
var Time;
var Type;
function SetFocus(id, Time, Type) {
    if (typeof $('#' + id) !== 'undefined') {
        if (Type === 1) {
            setTimeout(function () {
                $('#' + id).focus();
            }, Time);
        }
        else
            if (Type === 2) {
                setTimeout(function () {
                    $('#' + id).data("kendoComboBox").focus();
                }, Time);
            } else
                if (Type === 3) {
                    setTimeout(function () {
                        $('#' + id).data("kendoNumericTextBox").focus();
                    }, Time);
                }
    }
}

function getExpirationTime() {
    var userProfileData = localStorageService.get(lsUsrPData);
    var envData = getCurrentEnvData();
    var date = new Date();
    date.setTime(date.getTime() + (envData.SessionTimeout * 60 * 1000));
    return date;
}

function createCookie() {
    var date = getExpirationTime();
    if (!$.cookie('LSSUX')) {
        updateCookie();
        $(window).on("unload", function (e) {
            $.removeCookie('LSSUX', {
                path: '/'
            });
        });
    } else {
        if (window.top == window.self) {
            $.removeCookie('LSSUX', { path: '/' });
            createCookie();

            //TODO: The below alert message removed to fix LSS-3208

            //bootbox.dialog({
            //    title: "LSS System Error",
            //    message: "LSS appears to be open in another tab, or may have been closed improperly.  If you proceed with multiple windows open, LSS may not operate correctly.",
            //    buttons: {
            //        Yes: {
            //            label: "Continue",
            //            callback: function () {
            //                $.removeCookie('LSSUX', {
            //                    path: '/'
            //                });
            //                createCookie();
            //            }
            //        },
            //        No: {
            //            label: "Cancel",
            //            callback: function() {
            //                window.location = "Views/Home/Error.html";
            //            }
            //        }
            //    }
            //});
        }
    }
}

function updateCookie() {
    var date = getExpirationTime();
    if ($.cookie('LSSUX')) {
        $.removeCookie('LSSUX', {
            path: '/'
        });
    }
    $.cookie('LSSUX', localStorageService.get('userProfileData').Token, {
        path: '/',
        expires: date
    });
}

function showLoading() {
    $("#divShield").show();
}

function hideLoading() {
    $("#divShield").hide();
}

$(function () { $('.vwpanel-show').click(function () { $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft"); }); })

$(function () { $('.vwpanel-close').click(function () { $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft"); }); })

//$(function () { $('[data-toggle="tooltip"]').tooltip(); $('[data-toggle="popover"]').popover(); })
//$(function () { $.notifyClose("all"); alert('hi');})
function attachEscapeCancel() { $(document).keyup(function (e) { var keyCode = (event.keyCode ? event.keyCode : event.which); if (keyCode === 27) { $.notifyClose("all"); } }); return false; }

function isValidDate(dateString) {
    // First check for the pattern
    if (!/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(dateString))
        return false;

    // Parse the date parts to integers
    var parts = dateString.split("/");
    var day = parseInt(parts[1], 10);
    var month = parseInt(parts[0], 10);
    var year = parseInt(parts[2], 10);

    // Check the ranges of month and year
    if (year < 1900 || year > 3000 || month == 0 || month > 12)
        return false;

    var monthLength = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

    // Adjust for leap years
    if (year % 400 == 0 || (year % 100 != 0 && year % 4 == 0))
        monthLength[1] = 29;

    // Check the range of the day
    return day > 0 && day <= monthLength[month - 1];
};

//$.notifyDefaults(options); options : { type: "info", placement: { from: "top", align: "right" } });//$.notify(content, options)
function setNotifidefaults() {
    $.notifyClose();
    $.notifyDefaults({
        //allow_dismiss:false,
        newest_on_top: true, placement: { from: "top", align: "right" }, z_index: 99999, delay: 2000, mouse_over: null, animate: { enter: 'animated fadeInDown', exit: 'animated fadeOutUp' },
        template: '<div data-notify="container" class="col-xs-11 col-sm-10 alert alert-{0}" role="alert"><button type="button" aria-hidden="true" class="close" data-notify="dismiss">&times;</button><span data-notify="icon"></span><span data-notify="title">{1}</span> <span data-notify="message">{2}</span><div class="progress" data-notify="progressbar"><div class="progress-bar progress-bar-{0}" role="progressbar" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100" style="width: 0%;"></div></div><a href="{3}" target="{4}" data-notify="url"></a></div>'
    });
}

//sTitle - string content
//sMessage - string content
//sType - string (success, info, warning, danger) //refer - http://www.getbootstrap.com/components/#alerts
function showLssNotification(sTitle, sMessage, sType) {
    setNotifidefaults();
    $.notify({ title: sTitle, message: sMessage }, { type: 'pastel-' + sType });
    return attachEscapeCancel();
}


//sTitle - string content
//sMessage - string content
//sType - string (confirm, null) 
function showLssMessage(sTitle, sMessage, sType, allowEscape) {
    //  setNotifidefaults();
    //   $.notify({ title: sTitle, message: sMessage }, { type: sType });
    if (sType === "confirm") {
        bootbox.confirm({ message: sMessage, title: sTitle });
    }
    else {
        bootbox.alert({ message: sMessage, title: sTitle });
    }
    if (allowEscape) { return attachEscapeCancel(); }
}


localStorageService.add("cDirty", 'false');
function confirmLeavePage(e, param, target) {
    //TODO: To turn on dirty flag check across UX application, remove the below line.
    localStorageService.add("cDirty", 'false');
    if (localStorageService.get("cDirty") == 'true') {
        e.preventDefault();
        bootbox.dialog({
            message: "Are you sure you want to leave this page?",
            title: "Legal Solutions Suite",
            buttons: {
                Yes: {
                    label: CommonLabels.Yes,
                    callback: function () {
                        localStorageService.add("cDirty", 'false');
                        window.location = returnFullUrl(target);

                    }
                },
                No: {
                    label: CommonLabels.No,
                    callback: function () {
                        localStorageService.add("cDirty", 'true');
                        //e.preventDefault();
                    }
                }
            }
        });

        ////var answer = confirm("Are you sure you want to leave this page?")
        ////if (!answer) {
        ////    e.preventDefault();
        ////    }
        ////    else
        ////    {localStorageService.add("cDirty", 'false');}
    }
}

localStorageService.add("sourceCatCodes", null)
function showInModalWindowTemp(ctrl, sTitle, sUrl, sWidth, sHeight, onActivate, onClose) {
    ctrl.kendoWindow({
        width: sWidth,
        height: sHeight,
        title: sTitle,
        content: {
            template: sUrl
        },
        activate: onActivate,
        modal: true,
        pinned: true,
        close: onClose
    }).data("kendoWindow").center().open();
}


function showInModalWindow(ctrl, sTitle, sUrl, sWidth, sHeight, onActivate, onClose) {
    var window = ctrl.kendoWindow({
        width: sWidth,
        height: sHeight,
        title: sTitle,
        content: sUrl,
        activate: onActivate,
        modal: true,
        pinned: true,
        close: onClose
    }).data("kendoWindow");

    window.center().open();

    return window;
}

function showISMInModalWindow(ctrl, sTitle, sUrl, sWidth, sHeight, onActivate, onClose) {
    kendo.ui.progress(ctrl, true);
    var window = ctrl.kendoWindow({
        width: sWidth,
        height: sHeight,
        title: sTitle,
        content: sUrl,
        activate: onActivate,
        modal: true,
        pinned: true,
        close: onClose,
        refresh: function () {
            kendo.ui.progress(ctrl, false);
        }
    }).data("kendoWindow");

    window.center().open();

    return window;
}

function showLssConfirmMessage(sTitle, sMessage) {
    var sReturn;
    bootbox.dialog({
        message: sMessage,
        title: sTitle,
        buttons: {
            Yes: {
                label: CommonLabels.Yes,
                callback: function () {
                    sReturn = "true";
                }
            },
            No: {
                label: CommonLabels.No,
                callback: function () {
                    sReturn = "false";
                }
            }
        }
    });

    return sReturn;
}

//imgURL - h.ttps://randomuser.me/api/portraits/med/men/77.jpg'
function showLssImageMsg(sTitle, sMessage, imgUrl) {
    setNotifidefaults();
    $.notify({ title: sTitle, message: sMessage, icon: imgUrl },
        {
            type: 'minimalist', icon_type: 'image',
            template: '<div data-notify="container" class="col-xs-11 col-sm-10 alert alert-{0}" role="alert"><button type="button" aria-hidden="true" class="close" data-notify="dismiss">&times;</button><img data-notify="icon" class="img-circle pull-left"><span data-notify="title">{1}</span><span data-notify="message">{2}</span></div>'
        });
    return attachEscapeCancel();
}

function showLssBusinessMsg(sTitle, sMessage, sType) {

    return bootbox.alert("Hello world!");

    setNotifidefaults();
    $.notify({ title: sTitle, message: sMessage },
    {
        type: 'pastel-' + sType,
        template: '<div data-notify="container" class="col-xs-11 col-sm-10 alert alert-{0}" role="alert"><button type="button" aria-hidden="true" class="close" data-notify="dismiss">&times;</button><span data-notify="icon"></span><span data-notify="title">{1}</span><span data-notify="message">{2}</span></div>'
    });
    return attachEscapeCancel();
}

function FileUploadValidate(e) {
    Name = e.files[0].name;
    Type = e.files[0].rawFile.type;
    if (e.files[0].rawFile.type !== "") {
        upLoad = 1;
        if (Type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
            Type = 'application/msword';
        }
        Size = e.files[0].size;
        DocmanName = Name.substring(0, (Name.indexOf(".")));
        var len = e.files[0].extension.length;
        Extension = (e.files[0].extension).substring(1, len);
        e.sender.options.async.saveUrl = "" + upLoadDocDocument + "?envId=" + Env + "&docmanId=" + val + "&docName=" + DocmanName + "&fileName=" + Name + "&authorName='' &fileDesc='' &fileKeywords=''  &userId=" + UserId + "&contentType=" + Type + "&contentLength=" + Size + "&docTypeID=1&fileExt=" + Extension + "";
    }

    else {
        message = message + "\u2022" + " " + e.files[0].name + " " + '- Invalid Format<br />'
        e.sender.options.async.saveUrl = "";
    }
}

function showVideo(videoLink) {
    var sLink = videoLink;
    return '<video id="videoPlay" width="500" height="300"  Controls> <source src="' + sLink + '"  type="video/mp4" preload="none">  </video>';

}

function webDiv(sLink, sDiv) {
    var page = sLink;
    document.getElementById(sDiv).innerHTML = '<object data="' + page + '" type="text/html" style="overflow-x:hidden; width:95%" height="500px" style="overflow:auto;border:1px ridge blue"> <embed src="' + page + '" type="text/html" /></object>';
    return false;
}

function redirectToUrl(url, newWin) {
    var goLink = window.parent.document.getElementById('go');

    if (goLink) {
        if (newWin) {
            goLink.target = "_blank";
        }
        else {
            goLink.target = "_parent";
        }
        goLink.href = url;
        goLink.click();

        //goLink.target = "_blank";
    }
    else {
        window.parent.document.location.href = url;
    }
    //window.parent.document.getElementById('go').href = url;
    //window.parent.document.getElementById('go').click();
}

function returnFullUrl(url) {
    var angularRoute = "";
    if (url.indexOf("Content/") == -1 &&
        url.indexOf("Scripts/") == -1 &&
        url.indexOf("Imported/") == -1 &&
        url.indexOf("Login") == -1)
        if (url.length > 0 && url[0] == "/")
            angularRoute = "#";
        else
            angularRoute = "#/"

    return returnAppUrl() + angularRoute + url;
}

function returnBaseUrl() {
    return window.location.protocol + "//" + window.location.host;
}

function returnAppUrl(stripTrailingSlash) {
    var retUrl;
    if (typeof vDir !== 'undefined' && vDir !== "/") {
        retUrl = returnBaseUrl() + "/" + vDir;
    }
    else
        retUrl = returnBaseUrl();
    if (stripTrailingSlash && retUrl[retUrl.length - 1] == "/")
        retUrl = retUrl.substr(0, retUrl.length - 1);
    return retUrl;
}

function redirectToLogin() {
    window.location = returnFullUrl(isOnS3 ? "Login.html" : "Login") + (window.location.hash != "" ? "?ReturnUrl=" + encodeURIComponent(window.location.hash) : "");
}


jQuery(document).ready(function () {
    var offset = 220;
    var duration = 500;
    jQuery(window).scroll(function () {
        if (jQuery(this).scrollTop() > offset) {
            jQuery('.back-to-top').fadeIn(duration);
        } else {
            jQuery('.back-to-top').fadeOut(duration);
        }
    });

    jQuery('.back-to-top').click(function (event) {
        event.preventDefault();
        jQuery('html, body').animate({ scrollTop: 0 }, duration);
        return false;
    });

    jQuery('body').on('click', '.k-pager-nav', function () {
        window.scrollTo(0, 0);
    })

    ApplyKendoGridResizeColumnFix()
});

function ApplyKendoGridResizeColumnFix() {
    kendo.ui.Grid.prototype._positionColumnResizeHandle = function () {
        var that = this,
            indicatorWidth = that.options.columnResizeHandleWidth,
            lockedHead = that.lockedHeader ? that.lockedHeader.find("thead:first") : $();

        that.thead.add(lockedHead).on("mousemove" + ".kendoGrid", "th", function (e) {
            var th = $(this);
            if (th.hasClass("k-group-cell") || th.hasClass("k-hierarchy-cell")) {
                return;
            }
            that._createResizeHandle(th.closest("div"), th);
        });
    };
}

function signout() {
    //$("body").fadeOut(50);

    bootbox.dialog({
        message: CommonLabels.Signout,
        title: CommonLabels.Lss,
        buttons: {
            Yes: {
                label: CommonLabels.Yes,
                callback: function () {
                    userProfileData = null;
                    if (apiConfig.IsCognito == true && apiConfig.UseCognitoSignIn == true) {
                        window.location.href = logOutCognitoURL;
                    }
                    else
                        window.location = returnFullUrl("Login");
                }
            },
            No: {
                label: CommonLabels.No
            }
        }
    });
}
//Creates a gloabl object called templateLoader with a single method "loadExtTemplate"
var templateLoader = (function ($, host) {
    return {
        loadExtTemplate: function (path) {
            var tmplLoader = $.get(path)
                .success(function (result) {
                    $("body").append(result);
                })
                .error(function (result) {
                    alert(CommonLabels.ErrLoad);
                })
            tmplLoader.complete(function () {
                $(host).trigger("TEMPLATE_LOADED", [path]);
            });
        }
    };
})(jQuery, document);

function TestLssScript() {
    return "Test Lss with Jasmine script!";
}
// Internet Explorer
var win;
var cancelKeypress;
if ("onhelp" in window)
    window.onhelp = function () {
        bootbox.dialog({
            message: CommonLabels.Helpmsg,
            title: CommonLabels.Lss,
            buttons: {
                Yes: {
                    label: CommonLabels.More,
                    callback: function () {
                        //http://www.csc.com
                        win = window.open('http://localhost:61247/LSSuite/LSS.UX//UX/Content/helpfiles/LSS_UX_UserManual.chm', '_blank');
                        win.focus();
                    }

                },
                No: {
                    label: CommonLabels.Close
                }
            }
        });
        return false;
    }
    // Others
else {

    document.onkeydown = function (evt) {
        cancelKeypress = (evt.keyCode == 112);
        if (cancelKeypress) {  // F1 was pressed
            bootbox.dialog({
                message: CommonLabels.Helpmsg,
                title: CommonLabels.Lss,
                buttons: {
                    Yes: {
                        label: CommonLabels.More,
                        callback: function () {
                            //http://www.csc.com
                            win = window.open('http://localhost:61247/LSSuite/LSS.UX//UX/Content/helpfiles/LSS_UX_UserManual.chm', '_blank');
                            win.focus();
                        }
                    },
                    No: {
                        label: CommonLabels.Close
                    }
                }
            });
            return false;
        }
    }

    // Additional step required for Opera
    document.onkeypress = function (evt) {
        if (cancelKeypress)
            return false;
    }
}

function updateAPIURLWithData(url, data) {
    debugger;
    for (var attr in data) {
        url = url.replace("{" + attr + "}", data[attr]);
    }
    return url;
}

function getCurrentEnvData() {
    var userProfileData = localStorageService.get(lsUsrPData);
    var envData = localStorageService.get(lsEnvData);
    if (userProfileData && envData) {
        return envData.filter(function (env) {
            return env.EnvID == userProfileData.EnvId;
        })[0];
    }
    return null;
}
function loadPdfReport(ReportContent, container) {
    //var htmlString = JSON.stringify({ htmlString: ReportContent });
    var key = CryptoJS.enc.Utf8.parse(reportKeys);
    var iv = CryptoJS.enc.Utf8.parse(reportKeys);
    
    var htmlString = JSON.stringify({ htmlString: CryptoJS.AES.encrypt(CryptoJS.enc.Utf8.parse(ReportContent), key,
        {
            keySize: 128 / 8,
            iv: iv,
            mode: CryptoJS.mode.CBC,
            padding: CryptoJS.pad.Pkcs7
        }).toString()
    });
    $.ajax({
        type: 'POST',
        url: getConvertHtmlToPdfAPI,
        data: htmlString,
        contentType: 'application/json; charset=utf-8',
        dataType: 'json',
        async: true,
        success: function (data, textStatus, xhr) {
            var pdfContainer = $(container);
            if (pdfContainer.length > 0 && typeof pdfContainer[0] !== 'undefined') {
                if (window.navigator && window.navigator.msSaveOrOpenBlob) {
                    var blob = b64toBlob(data.PdfReport, "application/pdf", 512);
                    window.navigator.msSaveOrOpenBlob(blob);
                }
                else {
                    var obj = $('<object type="application/pdf" width="100%" height="100%" border="1"></object>');
                    $(container).append(obj);
                    obj.attr('data', 'data:application/pdf;base64,' + data.PdfReport);
                }
            }
            kendo.ui.progress($(document.body), false);
        },
        error: function (data, textStatus, xhr) {
            kendo.ui.progress($(document.body), false);
        }
    });
}


function loadPdfReportfromPDFByte(ReportPDFContent, container) {

    var pdfContainer = $(container);
    if (pdfContainer.length > 0 && typeof pdfContainer[0] !== 'undefined') {
        if (window.navigator && window.navigator.msSaveOrOpenBlob) {
            var blob = b64toBlob(data.PdfReport, "application/pdf", 512);
            window.navigator.msSaveOrOpenBlob(blob);
        }
        else {
            var obj = $('<object type="application/pdf" width="100%" height="100%" border="1"></object>');
            $(container).append(obj);
            obj.attr('data', 'data:application/pdf;base64,' + ReportPDFContent.PdfReport);
        }
    }

    kendo.ui.progress($(document.body), false);

}

function b64toBlob(b64Data, contentType, sliceSize) {
    contentType = contentType || '';
    sliceSize = sliceSize || 512;

    var byteCharacters = atob(b64Data);
    var byteArrays = [];

    for (var offset = 0; offset < byteCharacters.length; offset += sliceSize) {
        var slice = byteCharacters.slice(offset, offset + sliceSize);

        var byteNumbers = new Array(slice.length);
        for (var i = 0; i < slice.length; i++) {
            byteNumbers[i] = slice.charCodeAt(i);
        }

        var byteArray = new Uint8Array(byteNumbers);

        byteArrays.push(byteArray);
    }

    var blob = new Blob(byteArrays, { type: contentType });
    return blob;
}

function fromQueryString(query) {
    var output = {};
    var kvps = query.split('&');
    for (var i = 0; i < kvps.length; i++) {
        output[kvps[i].split('=')[0]] = kvps[i].split('=')[1];
    }
    return output;
}
//LSS-5112: Added method for showing clear button in textbox
function tog(v) {
    return v ? 'addClass' : 'removeClass';
}
