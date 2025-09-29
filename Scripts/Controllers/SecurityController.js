var ssoToken;
var ssoUser;
var ssoEnvId;
var ssoinvoice;
var ssoDocumentId;
var ssoClaimNo;
var ssoUrl;
var ssoMatterId;
var ssoExpenseId;
var ssoErrorMsg;
var ssoStakeHolderId;
var ssoLob;
var ssoCoverageCd;
var redirect = false;
var sessionTimeout;
var sessionTimeoutWarning;
var timeoutWarning;

//var lssMvcApp = angular.module('lssMvc', []);
lssMvcApp.controller('loginController', ['$scope', '$http', 'lssAPIFactory', '$filter',
    function ($scope, $http, lssAPIFactory, $filter) {
        angular.element(document).ready(function () {
            $scope.names = [];
            $scope.getLabelForLogin();
            $scope.ShowEnvPanelForChangePwd = false;
            $scope.ShowEnvPanelForResetPwd = false;
            $scope.showFAQPanel = true
            $scope.showGuidelineAcceptance = false;
            $scope.showAdditionalDocuments = false;
            $scope.GuidelineAccept = false;
            $scope.GuidelineValidKey = 'NO_GUIDLINES_REQ';
            $scope.isQuestionDataLoaded = false;
            resetSession();
            localStorageService.remove(lsUsrPData);
            sessionStorage.removeItem("routingPermissions");
            localStorageService.remove("lfLoginStatus");


            var link = window.location.href;
            if (link.toUpperCase().indexOf("ONEBEACON") > 0) {
                $scope.showPanel('showOBBrowser');
            } else {
                $scope.showPanel('Login');
            }

            setSSOParams(); //LSS-6528
            $scope.showSSOOption = false;

            //Cognito Stuff
            if (apiConfig.IsCognito == true && apiConfig.UseCognitoSignIn == true) {
                let RedUrlStartIndex = window.location.href.indexOf("code=");
                let RedUrlEndIndex = window.location.href.length;
                var SplitParts = window.location.href.substring(RedUrlStartIndex, RedUrlEndIndex).split('=');
                $scope.auth_code;
            }
            //
            
            if (typeof ssoErrorMsg !== 'undefined' && ssoErrorMsg !== "") {
                var msg = ssoErrorMsg;
                ssoErrorMsg = "";
                showError(msg, 'Login');
            }
            else if (ssoToken && (!ssoEnvId || ssoEnvId == 0))
                $scope.showEnvironments();
            else if (ssoToken && ssoEnvId) {
                getEnvironmentsForSSO(ssoEnvId);
                //validateLogin(ssoEnvId, ssoUser, ""); //Moved Validate Login in success callback method of getEnvironmentsForSSO method
            }
            else if (apiConfig.IsCognito == true && apiConfig.UseCognitoSignIn == true && SplitParts.length >= 2 && SplitParts[0] == "code") {
                $scope.auth_code = SplitParts[1];
                validateLogin();
            }
            else if (apiConfig.IsCognito == true && apiConfig.UseCognitoSignIn == true) {
                //window.location.href = apiConfig.CognitoHostedUIURL + vDir + "Login";
                window.location.href = logInCognitoURL;
                //window.location.href = apiConfig.CognitoHostedUIURL + vDir + "Views/Home/Error.html";
            }
            else
                $scope.hideLoading = false;
            if (ssoUrl)
                $scope.showSSOOption = true;

            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }
        });

        if (localStorageService.get('rememberme') && localStorageService.get('rememberme') != '') {
            $('#rememberme').attr('checked', 'checked');
            $scope.loginEmail = localStorageService.get('username')
            $scope.loginPwd = localStorageService.get('pass')
        } else {
            $('#rememberme').removeAttr('checked');
            $('#inputEmail').val('');
            $('#inputPassword').val('');
        }
        $scope.showEnvironments = function () {
            var inputEmail = $('#inputEmail').val().trim();
            var inputPwd = $('#inputPassword').val();
            if ($('#rememberme').is(':checked')) {
                // save username and password
                localStorageService.add('username', inputEmail)
                localStorageService.add('pass', inputPwd)
                localStorageService.add('rememberme', $('#rememberme').val())
            } else {
                localStorageService.add('username', "")
                localStorageService.add('pass', "")
                localStorageService.add('rememberme', "")

            }

            var queries = {};

            var params = location.hash.substr(1).split("?");
            var url = (params.length > 1) ? params[1].split("&") : [];
            //check for query string
            if (url.length > 1) {

                $.each(url, function (c, q) {
                    var i = q.split('=');
                    queries[i[0].toString()] = i[1].toString();
                });
            }

            //check if envid is available in querystring , and redired to page directly 
            if (queries.hasOwnProperty('e')) {
                var envalue = queries.e;
                $.ajax({
                    url: updateAPIURLWithData(getEnvironmentAPI, { iEnvId: envalue }),
                    dataType: "json",
                    success: function (result) {
                        var arrEnvironments = [];
                        if (result.length === 0 || result === undefined) {
                            var errorMsg = "This user credential is not available in any environments OR the account has been locked.";
                            showError(errorMsg, 'Login');
                            return;
                        }
                        if (result !== null && result !== undefined) {
                            $.each(result, function (key, value) {
                                arrEnvironments.push({
                                    "EnvID": value.EnvID,
                                    "EnvDisplayName": value.EnvDisplayName,
                                    "VersionNo": value.VersionNumber,
                                    "BuildNo": value.BuildNumber,
                                    "SessionTimeout": value.SessionTimeout,
                                    "SessionTimeoutWarning": value.SessionTimeoutWarning,
                                    "DefaultEmailDomain": value.DefaultEmailDomain
                                });
                            });
                        };                       
                        $scope.environments = arrEnvironments;
                        localStorageService.add("envdata", arrEnvironments);
                        localStorageService.add("VersionNo", $scope.environments[0].VersionNo);
                        $scope.showEnvPanel = false;
                        $("#signIn").attr("disabled", "disabled");
                        localStorageService.add("VersionNo", arrEnvironments[0].VersionNo)
                        localStorageService.add("BuildNo", arrEnvironments[0].BuildNo)
                        localStorageService.add("Timeout", arrEnvironments[0].Timeout)
                        //if (inputEmail.indexOf('@') == -1) {
                        //    if (typeof arrEnvironments[0].UserEmail !== 'undefined') {
                        //        inputEmail = arrEnvironments[0].UserEmail;
                        //    } else {
                        //        inputEmail += "@" + arrEnvironments[0].DefaultEmailDomain;
                        //    }
                        //}
                        validateLogin(arrEnvironments[0].EnvID, inputEmail, $("#inputPassword").val());
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }
                    },
                    error: function (result) {
                        $scope.hideLoading = true;
                        var errorMsg = "Error occured while accessing the API service";
                        showError(errorMsg, 'Login');
                    }
                });
            }
            else {
                if ((inputEmail !== '' && inputPwd !== '') || ssoUser) {
                    inputEmail = ssoUser || inputEmail;
                    $scope.hideLoading = true;
                    $.ajax({
                        url: getEnvironmentsByEmailAPI,
                        data: {
                            userEmail: inputEmail
                        },
                        dataType: "json",
                        success: function (result) {
                            var arrEnvironments = [];
                            if (result.EnvReturnCode === 0 && result.Environments === null) {
                                var errorMsg = "This user credential is not available in any environments OR the account has been locked.";
                                showError(errorMsg, 'Login');
                                return;
                            }


                            if (result !== null && result !== undefined) {
                                $.each(result.Environments, function (key, value) {
                                    arrEnvironments.push({
                                        "EnvID": value.EnvID,
                                        "EnvDisplayName": value.EnvDisplayName,
                                        "VersionNo": value.VersionNumber,
                                        "BuildNo": value.BuildNumber,
                                        "SessionTimeout": value.SessionTimeout,
                                        "SessionTimeoutWarning": value.SessionTimeoutWarning,
                                        "DefaultEmailDomain": value.DefaultEmailDomain,
                                        "UserEmail": value.UserEmail
                                    });
                                });
                                $scope.environments = arrEnvironments;
                                localStorageService.add("envdata", arrEnvironments);
                                localStorageService.add("VersionNo", $scope.environments[0].VersionNo);
                                localStorageService.add("BuildNo", $scope.environments[0].BuildNo);
                                if (arrEnvironments.length == 1) {
                                    $scope.showEnvPanel = false;
                                    $("#signIn").attr("disabled", "disabled");
                                    localStorageService.add("VersionNo", arrEnvironments[0].VersionNo)
                                    localStorageService.add("BuildNo", arrEnvironments[0].BuildNo)
                                    localStorageService.add("Timeout", arrEnvironments[0].Timeout)
                                    //if (inputEmail.indexOf('@') == -1) {
                                    //    if (typeof arrEnvironments[0].UserEmail !== 'undefined') {
                                    //        inputEmail = arrEnvironments[0].UserEmail;
                                    //    } else {
                                    //        inputEmail += "@" + arrEnvironments[0].DefaultEmailDomain;
                                    //    }
                                    //}
                                    validateLogin(arrEnvironments[0].EnvID, inputEmail, $("#inputPassword").val());
                                }


                                else if (arrEnvironments.length > 1) {
                                    //$scope.showLoginPanel = false;
                                    //$scope.showEnvPanel = true;
                                    $scope.ShowEnvPanelForChangePwd = false;
                                    $scope.ShowEnvPanelForResetPwd = false;
                                    $scope.showPanel('Environment');
                                    $scope.hideLoading = false;
                                }
                                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                    $scope.$apply();
                                }
                            }
                        },
                        error: function (result) {
                            $scope.hideLoading = true;
                            var errorMsg = "Error occured while accessing the API service";
                            showError(errorMsg, 'Login');
                        }
                    });
                }
            };
        }
        $scope.changeLang = function () {
            $scope.getLabelForLogin();
        }

        $scope.getLabelForLogin = function () {
            $.ajax({
                url: loginLangConfig,
                async: false,
                success: function (result) {
                    if ($scope.names.length == 0) {
                        angular.forEach(result, function (val, key) {
                            var tempObj = { text: val.Language, value: val.Culture };
                            $scope.names.push(tempObj);
                        });
                        $scope.selectedName = $scope.names[0];
                    }

                    var langVal = $scope.selectedName.value;
                    var cultureLang = $filter('filter')(result, {
                        'Culture': langVal
                    });
                    $scope.Labels = cultureLang[0].Labels;
                }
            });
        }

        $scope.getSelectedEnv = function () {
            $scope.hideLoading = true;
            var tmpEnvironments = localStorageService.get("envdata");
            $.each(tmpEnvironments, function (key, value) {
                if ($("#environments").val() == value.EnvID) {
                    $scope.selectedEnv = value;
                    localStorageService.add("VersionNo", value.VersionNo)
                    localStorageService.add("BuildNo", value.BuildNo)
                    if (!$scope.ShowEnvPanelForChangePwd && !$scope.ShowEnvPanelForResetPwd) { //Normal login scenario for any selected environment.
                        var inputEmail = ssoUser || $("#inputEmail").val();
                        //if (inputEmail.indexOf('@') == -1) {
                        //    if (typeof value.UserEmail !== 'undefined') {
                        //        inputEmail = value.UserEmail;
                        //    } else {
                        //        inputEmail += "@" + value.DefaultEmailDomain;
                        //    }
                        //}
                        validateLogin(value.EnvID, inputEmail, $("#inputPassword").val());
                    }
                    else if ($scope.ShowEnvPanelForResetPwd) {
                        $scope.selectedEnvId = value.EnvID;
                        var dateOffset = 24 * 60 * 60 * 1000 * 7;  //7 days
                        var questionsRequiredDate = new Date();
                        questionsRequiredDate.setTime(questionsRequiredDate.getTime() - dateOffset);
                        var createdDate = new Date(value.CreatedDtm);
                        if (questionsRequiredDate.getTime() >= createdDate.getTime()) {
                            getResetPasswordQuestions(value.EnvID);
                        }
                        else {
                            doResetPassword(value.EnvID);
                        }
                    }
                    else { // environment selected for change password scenario. Hence, change the password and once it's success, login to the default page.
                        doChangePassword(value.EnvID);
                    }
                    $scope.environments = tmpEnvironments;
                }
            });
        };

        $scope.showPanel = function (panelName) {
            switch (panelName) {
                case 'Login':
                    $scope.showLoginPanel = true;
                    $scope.showEnvPanel = false;
                    $scope.showResetPwdPanel = false;
                    $scope.showChangePwdPanel = false;
                    $scope.showFAQPanel = false;
                    $scope.showGuidelineAcceptance = false;
                    $scope.showAdditionalDocuments = false;
                    break;
                case 'Environment':
                    $scope.showLoginPanel = false;
                    $scope.showEnvPanel = true;
                    $scope.showResetPwdPanel = false;
                    $scope.showChangePwdPanel = false;
                    $scope.showFAQPanel = false;
                    $scope.showGuidelineAcceptance = false;
                    $scope.showAdditionalDocuments = false;
                    break;
                case 'ResetPassword':
                    $scope.showLoginPanel = false;
                    $scope.showEnvPanel = false;
                    $scope.showResetPwdPanel = true;
                    $scope.showChangePwdPanel = false;
                    $scope.showFAQPanel = false;
                    $scope.showGuidelineAcceptance = false;
                    $scope.showAdditionalDocuments = false;
                    break;
                case 'ChangePassword':
                    $scope.showLoginPanel = false;
                    $scope.showEnvPanel = false;
                    $scope.showResetPwdPanel = false;
                    $scope.showChangePwdPanel = true;
                    $scope.showFAQPanel = false;
                    $scope.showGuidelineAcceptance = false;
                    $scope.showAdditionalDocuments = false;
                    break;
                case 'FAQ':
                    $scope.showLoginPanel = false;
                    $scope.showEnvPanel = false;
                    $scope.showResetPwdPanel = false;
                    $scope.showChangePwdPanel = false;
                    $scope.showFAQPanel = true;
                    $scope.showGuidelineAcceptance = false;
                    $scope.showAdditionalDocuments = false;
                    break;
                case 'showOBBrowser':
                    $scope.showLoginPanel = false;
                    $scope.showEnvPanel = false;
                    $scope.showResetPwdPanel = false;
                    $scope.showChangePwdPanel = false;
                    $scope.showFAQPanel = false;
                    $scope.showOBBrowserPanel = true;
                    $scope.showGuidelineAcceptance = false;
                    $scope.showAdditionalDocuments = false;
                    break;
                case 'GuidelineAcceptance':
                    $scope.showLoginPanel = false;
                    $scope.showEnvPanel = false;
                    $scope.showResetPwdPanel = false;
                    $scope.showChangePwdPanel = false;
                    $scope.showFAQPanel = false;
                    $scope.showOBBrowserPanel = false;
                    $scope.showGuidelineAcceptance = true;
                    $scope.showAdditionalDocuments = false;
                    $("#signIn").removeAttr('disabled');
                    break;
                case 'AdditionalDocuments':
                    $scope.showLoginPanel = false;
                    $scope.showEnvPanel = false;
                    $scope.showResetPwdPanel = false;
                    $scope.showChangePwdPanel = false;
                    $scope.showFAQPanel = false;
                    $scope.showOBBrowserPanel = false;
                    $scope.showGuidelineAcceptance = false;
                    $scope.showAdditionalDocuments = true;
                    $("#signIn").removeAttr('disabled');
                    break;

            }
        }
        $scope.changePassword = function () {
            var chgInputEmail = $('#chgInputEmail').val().trim();
            var chgCurrPassword = $('#chgCurrPassword').val();
            var chgNewPassword = $('#chgNewPassword').val();
            var chgConfirmPassword = $('#chgConfirmPassword').val();
            $scope.ShowEnvPanelForResetPwd = false;

            if (chgNewPassword !== chgConfirmPassword) {
                var errorMessage = "Your new passwords do not match.";
                showLssMessage("Change Password", errorMessage, "danger");
                return;
            }

            if (chgInputEmail !== '' && chgCurrPassword !== '' && chgNewPassword !== '' && chgConfirmPassword !== '') {
                showEnvironmentForChangePwd(chgInputEmail);
                $scope.ShowEnvPanelForChangePwd = true;
            }
        }

        function showEnvironmentForChangePwd(inputEmail) {
            if (inputEmail !== '') {
                $scope.hideLoading = true;
                $.ajax({
                    url: getEnvironmentsByEmailAPI,
                    data: {
                        userEmail: inputEmail
                    },
                    dataType: "json",
                    success: function (result) {
                        var arrEnvironments = [];
                        if (result !== null && result.EnvReturnCode === 0 && result.Environments === null) {
                            var errorMsg = "This user credential is not available in any environments OR the account has been locked.";
                            showError(errorMsg, 'ChangePassword');
                            return;
                        }

                        if (result !== null && result !== undefined && result.Environments !== null) {
                            $.each(result.Environments, function (key, value) {
                                arrEnvironments.push({
                                    "EnvID": value.EnvID,
                                    "EnvDisplayName": value.EnvDisplayName,
                                    "VersionNo": value.VersionNumber,
                                    "SessionTimeout": value.SessionTimeout,
                                    "SessionTimeoutWarning": value.SessionTimeoutWarning,
                                    "DefaultEmailDomain": value.DefaultEmailDomain
                                });
                            });

                            $scope.environments = arrEnvironments;
                            localStorageService.add("envdata", arrEnvironments);

                            if (arrEnvironments.length == 1) {
                                doChangePassword(arrEnvironments[0].EnvID);
                            }

                            else if (arrEnvironments.length > 1) {
                                //$scope.showLoginPanel = false;
                                //$scope.showEnvPanel = true;
                                $scope.ShowEnvPanelForChangePwd = true;
                                $scope.showPanel('Environment');
                                $scope.hideLoading = false;
                            }
                            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                $scope.$apply();
                            }
                        }
                    },
                    error: function (result) {
                        var errorMessage = "Error occured while accessing the API service";
                        showLssMessage("Change Password", errorMessage, "danger");
                    }
                });
            }
        }

        $scope.resetPassword = function () {
            var rstInputEmail = $('#resetEmail').val().trim();
            var rstFirstName = $('#resetFirstName').val();
            var rstLastName = $('#resetLastName').val();
            if ($scope.isQuestionDataLoaded) {
                doResetPassword($scope.selectedEnvId);
            }
            else {
                if (rstInputEmail !== '' && rstFirstName !== '' && rstLastName !== '') {
                    showEnvironmentForResetPwd(rstInputEmail);
                    $scope.ShowEnvPanelForResetPwd = true;
                }
            }
        }

        $scope.ssoRedirect = function () {
            window.location.href = ssoUrl;
        }


        function showEnvironmentForResetPwd(inputEmail) {
            if (inputEmail !== '') {
                $scope.hideLoading = true;
                $.ajax({
                    url: getEnvironmentsByEmailAPI,
                    data: {
                        userEmail: inputEmail
                    },
                    dataType: "json",
                    success: function (result) {
                        var arrEnvironments = [];
                        if (result !== null && result.EnvReturnCode === 0 && result.Environments === null) {
                            var errorMsg = "This user credential is not available in any environments OR the account has been locked.";
                            showError(errorMsg, 'ChangePassword');
                            return;
                        }

                        if (result !== null && result !== undefined && result.Environments !== null) {
                            $.each(result.Environments, function (key, value) {
                                arrEnvironments.push({
                                    "EnvID": value.EnvID,
                                    "EnvDisplayName": value.EnvDisplayName,
                                    "VersionNo": value.VersionNumber,
                                    "SessionTimeout": value.SessionTimeout,
                                    "SessionTimeoutWarning": value.SessionTimeoutWarning,
                                    "DefaultEmailDomain": value.DefaultEmailDomain,
                                    "CreatedDtm": value.CreatedDtm
                                });
                            });

                            $scope.environments = arrEnvironments;
                            localStorageService.add("envdata", arrEnvironments);

                            if (arrEnvironments.length == 1) {
                                $scope.selectedEnv = arrEnvironments[0];
                                $scope.selectedEnvId = arrEnvironments[0].EnvID;
                                var dateOffset = 24 * 60 * 60 * 1000 * 7;  //7 days
                                var questionsRequiredDate = new Date();
                                questionsRequiredDate.setTime(questionsRequiredDate.getTime() - dateOffset);
                                var createdDate = new Date(arrEnvironments[0].CreatedDtm);
                                if (questionsRequiredDate.getTime() >= createdDate.getTime()) {
                                    getResetPasswordQuestions(arrEnvironments[0].EnvID);
                                }
                                else {
                                    doResetPassword(arrEnvironments[0].EnvID);
                                }
                            }

                            else if (arrEnvironments.length > 1) {
                                //$scope.showLoginPanel = false;
                                //$scope.showEnvPanel = true;
                                $scope.ShowEnvPanelForResetPwd = true;
                                $scope.showPanel('Environment');
                                $scope.hideLoading = false;
                            }
                            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                $scope.$apply();
                            }
                        }
                    },
                    error: function (result) {
                        var errorMessage = "Error occured while accessing the API service";
                        showLssMessage("Change Password", errorMessage, "danger");
                    }
                });
            }
        }

        function validateLogin(envId, inputEmail, inputPassword) {
            var retUrlStartIndex = window.location.href.indexOf("ReturnUrl=");
            var retUrlEndIndex = 0;
            var retUrlVal = "";
            //if (vDir !== "/") {
            //    retUrlVal = '/' + vDir;
            //}
            var errorMsg = '';

            if (retUrlStartIndex !== -1) {
                retUrlStartIndex = retUrlStartIndex + 10; // if ReturnUrl available, get the starting index of the actual return url after "ReturnUrl="
                retUrlEndIndex = window.location.href.length;
                retUrlVal += decodeURIComponent(window.location.href.substring(retUrlStartIndex, retUrlEndIndex));
            }
            //LSS-7653 - If return url is not available in query string, then try to retrieve it from $scope.LocalStorageReturnUrl variable.
            else if ($scope.LocalStorageReturnUrl != null && $scope.LocalStorageReturnUrl != "") {
                retUrlVal = decodeURIComponent($scope.LocalStorageReturnUrl);
            }

            if (retUrlVal.indexOf("http") == -1) {
                retUrlVal = vDir + retUrlVal;
                if (vDir !== "/") {
                    retUrlVal = "/" + retUrlVal;
                }
            }
            var options = {
                url: tokenAPI,
                dataType: "json",
                type: "POST",
                cache: false,
                data: {
                    //envid: envId,
                    username: inputEmail,
                    password: inputPassword,
                    grant_type: "password",
                    client_id: apiConfig.CLIENT_ID,
                    ssoToken: ssoToken
                    //returnUrl: retUrlVal,
                    //isRememberMe: $("#rememberme").is(":checked")
                },
                success: function (result) {
                    if (result !== null) {
                        var userProfileData;
                        sessionStorage.removeItem("routingPermissions");
                        console.log(JSON.stringify(result));                        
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
                                    grant_type: "password",
                                    client_id: apiConfig.CLIENT_ID,
                                    ssoToken: result.id_token
                                    //returnUrl: retUrlVal,
                                    //isRememberMe: $("#rememberme").is(":checked")
                                },
                                success: function (res) {                                   
                                    userProfileData = $.parseJSON(atob(res.id_token));
                                    getEnvironmentsForSSO(userProfileData.EnvId);
                                },
                                error: function (res) {
                                    var error;
                                    if (res.responseJSON)
                                        error = res.responseJSON.ExceptionMessage == undefined ? res.responseJSON.Message : res.responseJSON.ExceptionMessage;
                                    else
                                        error = "An error occured while attempting to log in to the system.  Please try again or contact support";

                                    bootbox.dialog({
                                        message: error,
                                        title: "Login",
                                        buttons: {
                                            Yes: {
                                                label: "OK",
                                                callback: function () {
                                                    window.location = returnFullUrl("Login");
                                                }
                                            }
                                        }
                                    });
                                }
                            })
                        }
                        else {
                            if (apiConfig.IsCognito == true) {
                                userProfileData = JSON.parse(atob(result.id_token));
                            }
                            else {
                                let idToken = (result.id_token).split('.')[1];
                                let idTokenbase64 = idToken.replace(/-/g, '+').replace(/_/g, '/');
                                let idTokenParse = JSON.parse(atob(idTokenbase64));
                                userProfileData = JSON.parse(idTokenParse.User)
                            }
                            //userProfileData = $.parseJSON(atob(result.id_token));
                        }                        
                        userProfileData.Token = result.access_token;
                        userProfileData.RefreshToken = result.refresh_token;
                        if (userProfileData["ReturnVal"] === "0") {
                            localStorageService.add(lsUsrPData, userProfileData);
                            $.ajax({
                                url: getUserProfile,
                                async: false,
                                dataType: "json",
                                cache: false,
                                data: { iEnvID: localStorageService.get(lsUsrPData).EnvId, sEmpID: localStorageService.get(lsUsrPData).EmployeeId },
                                success: function (result) {
                                    var userProfileDataNew = result;
                                    if (userProfileDataNew.length > 0) {
                                        var userProfile = localStorageService.get(lsUsrPData);
                                        $.extend(userProfile, { FirstName: userProfileDataNew[0].FirstName, LastName: userProfileDataNew[0].LastName, Locale: userProfileDataNew[0].Locale, CssThemesId: userProfileDataNew[0].CssThemesId });
                                        localStorageService.add(lsUsrPData, userProfile);


                                        var ValidInfo = $scope.getLFGuidelineValidation(userProfile);

                                        if (ValidInfo) {
                                            $scope.loadLSSHome();
                                        }
                                        else {
                                            localStorageService.add("lfLoginStatus", "NotCompleted");
                                        }
                                        //End ValidInfo condition
                                    }

                                },
                                error: function () {                                   
                                    localStorageService.remove('LocalStorageReturnUrl');//LSS-7653 - remove return from local storage, before redirecting the user
                                    window.location.href = retUrlVal;
                                }
                            });
                        }
                        else {
                            switch (userProfileData.LoginStatusCode) {
                                //This is a temperory solution - Just to notify the user with a valid message.
                                case 0:
                                    $('#inputPassword').val(''); //clear the password if error occured.
                                    errorMsg = "The email ID used for the user alraedy exists in the system.";
                                    showError(errorMsg, 'Login');
                                    break;
                                case -1:
                                case -2:
                                    $('#inputPassword').val(''); //clear the password if error occured.
                                    errorMsg = userProfileData["LoginStatusMessage"];
                                    showError(errorMsg, 'Login');
                                    break;
                                case -4:
                                    if ($scope.loginEmail.indexOf('@') == -1) {
                                        $scope.userEmail = $scope.loginEmail;
                                        $scope.currPassword = $scope.loginPwd;
                                    }
                                    else {
                                        $scope.userEmail = "";
                                        $scope.currPassword = "";
                                    }
                                    showError(userProfileData.LoginStatusMessage, 'ChangePassword');

                                    //showError(userProfileData.LoginStatusMessage, 'ResetPassword');
                                    break;
                                default:
                                    $('#inputPassword').val(''); //clear the password if error occured.
                                    errorMsg = userProfileData["LoginStatusMessage"];
                                    showError(errorMsg, 'Login');
                                    break;
                            }
                        }
                    }
                    else {
                        errorMsg = "Unexpected error occurred while logging in. Please contact the site administrator.";
                        showError(errorMsg, 'Login');
                    }
                },
                error: function (result) {
                    var error;
                    ResetSSOParams(); //LSS-5602 - In case SSO fails, set ssoParams to blank, so that normal login process can resume.

                    if (result.responseJSON) {
                        if (apiConfig.IsCognito == true && apiConfig.UseCognitoSignIn == true) {
                            error = result.responseJSON.error;
                        }
                        else
                            error = result.responseJSON.ExceptionMessage == undefined ? result.responseJSON.Message : result.responseJSON.ExceptionMessage;
                    }
                    else
                        error = "An error occured while attempting to log in to the system.  Please try again or contact support";
                    //if (error.LoginStatusCode) {
                    switch (error) {
                        //This is a temperory solution - Just to notify the user with a valid message.
                        case "":
                            $('#inputPassword').val(''); //clear the password if error occured.
                            errorMsg = "The email ID used for the user already exists in the system.";
                            showError(errorMsg, 'Login');
                            break;
                        //LSS-7558- Auto redirect to Change Password screen was not working after password expiration. It is fixed now.
                        case "Your password has expired.  Please change password now.":
                            if ($scope.loginEmail !== undefined && $scope.loginEmail.indexOf('@') == -1) {
                                $scope.userEmail = $scope.loginEmail;
                                $scope.currPassword = $scope.loginPwd;
                            }
                            else {
                                $scope.userEmail = "";
                                $scope.currPassword = "";
                            }
                            showError(error, 'ChangePassword');

                            //showError(error.LoginStatusMessage, 'ResetPassword');
                            break;
                        default:
                            $('#inputPassword').val(''); //clear the password if error occured.
                            //errorMsg = error["LoginStatusMessage"];
                            showError(error, 'Login');
                            break;
                    }
                    //}
                    //else {
                    //    var errorMsg = "Error occurred while accessing the security service. Please contact the site administrator.";
                    //    showError(errorMsg, 'Login');
                    //}
                }
            };

            function getSSOEnvDetails() {
                var currentEnv = localStorageService.get("envdata").filter(function (env) {
                    return env.EnvID == localStorageService.get(lsUsrPData).EnvId;
                });
                sessionTimeout = currentEnv[0].SessionTimeout;
                sessionTimeoutWarning = currentEnv[0].SessionTimeoutWarning;
                timeoutWarning = sessionTimeout - sessionTimeoutWarning;

                initSession(sessionTimeout, timeoutWarning);
            }

            $scope.loadLSSHome = function () {
                localStorageService.remove("lfLoginStatus");
                var userProfile = localStorageService.get(lsUsrPData);
                $.ajax({
                    url: getPageTemplateAPI,
                    async: false,
                    dataType: "json",
                    cache: true,
                    data: {
                        pageKey: "XCOMM",
                        intMatterStatusID: 0,
                        MatterID: 0,
                        locale: userProfile.Locale
                    },
                    success: function (data) {
                        localizationDict = {};
                        for (var i = 0; i < data.length; i++) {
                            localizationDict[data[i].ControlID] = data[i].ControlName;
                        }

                        localStorageService.add("commonLabels", localizationDict);
                    }
                });
                //var localizationResult = $.ajax({
                //    url: getlocalizationAPI,
                //    data: {
                //        iEnvId: localStorageService.get(lsUsrPData).EnvId,
                //        sLocaleID: userProfileDataNew[0].Locale
                //    },
                //    async: false,
                //}).responseText;
                //var localizationJSON = JSON.parse(localizationResult)

                //localizationDict = {}
                //localizationJSON.forEach(function (x) {
                //    localizationScreenDict = {}
                //    x.ScreenResources.forEach(function (y) {
                //        localizationScreenDict[y.Key] = y.Text
                //    })
                //    localizationDict[x.ScreenName] = localizationScreenDict
                //})

                //localStorageService.add("localization", localizationDict);

                var requiredFieldsResult = $.ajax({
                    url: getRequiredFieldsAPI,
                    data: {
                        iEnvId: localStorageService.get(lsUsrPData).EnvId
                    },
                    async: false,
                }).responseText;

                var requiredFieldsJSON = JSON.parse(requiredFieldsResult)

                requiredFieldsDict = {}
                requiredFieldsJSON.forEach(function (x) {
                    requiredFieldsScreenDict = {}
                    x.ScreenResources.forEach(function (y) {
                        requiredFieldsScreenDict[y.Key] = y.Required
                    })
                    requiredFieldsDict[x.ScreenName] = requiredFieldsScreenDict
                })

                localStorageService.add("requiredFields", requiredFieldsDict);

                $.ajax({
                    url: roleBasedScreenConfig,
                    async: false,
                    success: function (screenConfig) {
                        var screenConfigInfo;
                        if (localStorageService.get(lsUsrPData).UserGroupCode === "ADMINISTRATOR") {
                            localStorageService.add("screenConfigInfo", screenConfig[0]);
                        }
                        else {
                            localStorageService.add("screenConfigInfo", screenConfig[1]);
                        }
                    }
                });

                //Common Services
                $.ajax({
                    url: getMenu,
                    data: {
                        iEnvID: localStorageService.get(lsUsrPData).EnvId,
                        sCompanyCode: localStorageService.get(lsUsrPData).CompanyTypeCode,
                        sUserGrpCd: localStorageService.get(lsUsrPData).UserGroupCode,
                        sUserID: localStorageService.get(lsUsrPData).UserId,
                        sEmployeeID: localStorageService.get(lsUsrPData).EmployeeId
                    },
                    async: false,
                    success: function (menuDataFromApi) {
                        $.ajax({
                            url: menuConfig,
                            async: false,
                            success: function (keyUrlData) {
                                $.ajax({
                                    url: menuRoleConfig,
                                    async: false,
                                    success: function (menuConfigData) {
                                        var groups = {};
                                        var fullPath = window.location.protocol + "//" + window.location.host + "/";
                                        if (vDir !== "/") {
                                            fullPath = fullPath + vDir;
                                        }

                                        var roleConfigData;
                                        if (localStorageService.get(lsUsrPData).UserGroupCode === "ADMINISTRATOR") {
                                            roleConfigData = menuConfigData[menuRoleAdmin].MenuInfo;
                                        }
                                        else { roleConfigData = menuConfigData[menuRoleNonAdmin].MenuInfo; }

                                        $.each(menuDataFromApi, function (i, item) {
                                            if (item.Position != 'H0') {
                                                if (!groups[item.MenuHeader]) {
                                                    groups[item.MenuHeader] = {
                                                        name: item.MenuHeader, url: "", key: "", className: "dropdown", sub: []
                                                    };
                                                }
                                                var url = $.grep(keyUrlData, function (e) { return e.Key == item.Key; });
                                                if (url && url.length > 0) {
                                                    var subMenus = $.grep(roleConfigData, function (e) { return e.Title == item.MenuHeader; });
                                                    if (subMenus && subMenus.length > 0) {
                                                        var links = subMenus[0].Links.split(',');
                                                        if (links.length > 1) {
                                                            var linksIndex = links.indexOf(item.Key);
                                                            if (linksIndex >= 0) {
                                                                groups[item.MenuHeader].sub.push({
                                                                    name: item.MenuItem, url: fullPath + "#/" + url[0].Screen, key: item.Key, imageClass: url[0].ImageClass
                                                                });
                                                            }
                                                        }
                                                        else {
                                                            if (links[0] === item.Key) {
                                                                groups[item.MenuHeader].sub.push({
                                                                    name: item.MenuItem, url: fullPath + "#/" + url[0].Screen, key: item.Key, imageClass: url[0].ImageClass
                                                                });
                                                            }
                                                        }
                                                    }
                                                }
                                            }
                                        });

                                        var _headerData = {
                                            prodName: "Legal Solutions Suite",
                                            prodVer: localStorageService.get("VersionNo"),//"7.1",
                                            notification: "",
                                            UserDetails: {
                                                UserId: localStorageService.get(lsUsrPData).UserId,
                                                EmployeeId: localStorageService.get(lsUsrPData).EmployeeId,
                                                UserGroupCode: localStorageService.get(lsUsrPData).UserGroupCode,
                                                FirstName: localStorageService.get(lsUsrPData).FirstName,
                                                LastName: localStorageService.get(lsUsrPData).LastName
                                            },
                                            siteLinks: [{ name: "Home", url: "~/" },
                                            { name: "Administration", url: "~/" },
                                            { name: "Lawfirm Maintenance", url: "" }
                                            ],
                                            links: groups
                                        };

                                        //$scope.headerData = localStorageService.get("HeaderData");
                                        localStorageService.add("HeaderData", _headerData);

                                    }
                                });

                            }
                        });
                    }
                })

                $.ajax({
                    url: commonHelpDetailsAPI,
                    data: {
                        iEnvID: localStorageService.get(lsUsrPData).EnvId
                    },
                    async: false,
                    success: function (result) {
                        $.each(result, function (i, item) {
                            item.DocPath = returnFullUrl(item.DocPath);
                        });
                        localStorageService.add("HelpDetails", result);
                    }
                });
                //getting help files
                $.ajax({
                    url: commonHelpFilesAPI,
                    data: {
                        iEnvID: localStorageService.get(lsUsrPData).EnvId,
                        userGroupId: localStorageService.get(lsUsrPData).UserGroupId
                    },
                    async: false,
                    success: function (result) {
                        $.each(result, function (i, item) {
                            item.DocPath = returnFullUrl(item.DocPath);
                        });
                        localStorageService.add("HelpFiles", result);
                    }
                });
                //Getting Css Themes from DB
                $.ajax({
                    url: getCssThemesAPI,
                    data: {
                        iEnvID: localStorageService.get(lsUsrPData).EnvId
                    },
                    async: false,
                    success: function (result) {
                        localStorageService.add("CssThemes", result);
                    }
                });
                if (!(apiConfig.IsCognito == true && apiConfig.UseCognitoSignIn == true)) {
                    //getSSOEnvDetails()
                    var currentEnv = localStorageService.get("envdata").filter(function (env) {
                        return env.EnvID == localStorageService.get(lsUsrPData).EnvId;
                    });
                    sessionTimeout = currentEnv[0].SessionTimeout;
                    sessionTimeoutWarning = currentEnv[0].SessionTimeoutWarning;
                    timeoutWarning = sessionTimeout - sessionTimeoutWarning;

                    initSession(sessionTimeout, timeoutWarning);
                }
                if (retUrlVal.indexOf("http") != -1) {
                    if (retUrlVal.indexOf("?") != -1)
                        retUrlVal += "&";
                    else
                        retUrlVal += "?";
                    retUrlVal += "sessTimeout=" + sessionTimeout + "&sessTimeoutWarning=" + sessionTimeoutWarning + "&token=" + localStorageService.get(lsUsrPData).Token;
                }
                if (typeof ssoClaimNo !== 'undefined' && ssoClaimNo !== "" &&
                    typeof ssoStakeHolderId !== 'undefined' && ssoStakeHolderId !== "" &&
                    typeof ssoLob !== 'undefined' && ssoLob !== "" &&
                    typeof ssoCoverageCd !== 'undefined') {
                    $.ajax({
                        url: CallMetClaimWSAPI,
                        data: {
                            _intEnvID: localStorageService.get(lsUsrPData).EnvId,
                            _lossId: ssoClaimNo,
                            _stakeHolderId: ssoStakeHolderId,
                            _coverageCD: ssoCoverageCd,
                            _lob: ssoLob,
                            _userId: localStorageService.get(lsUsrPData).UserId
                        },
                        async: false,
                        success: function (result) {
                            if (result.ClaimNumber !== null) {
                                ssoClaimNo = result.ClaimNumber.split('|')[0];
                            }
                            localStorageService.add('ssoClaimNo', ssoClaimNo);

                            if (result.IsError || result.IsDuplicate) {
                                var erDesc = result.sErrMessage + result.errDesc;
                                if (erDesc.search("Claim Updated") >= 0) {
                                    window.location.href = returnFullUrl(result.RedirectTo || '/');
                                }
                                else {
                                    bootbox.dialog({
                                        message: result.sErrMessage + "<br/ > " + result.errDesc,
                                        title: result.sErrHeader,
                                        buttons: {
                                            OK: {
                                                label: "Ok",
                                                callback: function () {
                                                    window.location.href = returnFullUrl(result.RedirectTo || '/');
                                                }
                                            }
                                            //,
                                            //No: {
                                            //    label: "No",
                                            //    callback: function () {

                                            //    }
                                            //}
                                        }
                                    });
                                }
                            }
                            else
                                window.location.href = returnFullUrl(result.RedirectTo || '/');
                        }
                    });
                }
                else if (typeof ssoClaimNo !== 'undefined' && ssoClaimNo !== "") {
                    localStorageService.add('ssoClaimNo', ssoClaimNo);
                    window.location.href = returnFullUrl('/Matter/Matter');
                } else if (typeof ssoMatterId !== 'undefined' && ssoMatterId !== "") {
                    localStorageService.add('ssoMatterId', ssoMatterId);
                    window.location.href = returnFullUrl('/Matter/Matter');
                } else if (typeof ssoinvoice !== 'undefined' && ssoinvoice !== "") {
                    localStorageService.add('ssoinvoice', ssoinvoice);
                    window.location.href = returnFullUrl('/Tools/InvoiceSearch');
                } else if (typeof ssoExpenseId !== 'undefined' && ssoExpenseId !== "") {
                    localStorageService.add('ssoExpenseId', ssoExpenseId);
                    window.location.href = returnFullUrl('/Invoice/ThirdPartyExpense/');
                } else {

                    if (typeof ssoDocumentId !== 'undefined' && ssoDocumentId !== "") {
                        localStorageService.add("RedirectRMADocID", ssoDocumentId);
                    }

                    if (window.location.href.indexOf("Redirect=Yes") != -1) {
                        var queryString = {};
                        location.search.substr(1).split("&").forEach(function (pair) {
                            if (pair === "") return;
                            var parts = pair.split("=");
                            queryString[parts[0]] = parts[1] && decodeURIComponent(parts[1].replace(/\+/g, " "));
                        });
                        if (typeof queryString.Type !== 'undefined' && queryString.Type == 'DOCMAN' && typeof queryString.ID !== 'undefined') {
                            localStorageService.add("RedirectRMADocID", queryString.ID);
                        }
                    }
                    var InvoiceLockedById = 0;
                    var InvoiceLockedBy = "";
                    if (window.location.href.indexOf("INVSUB=Yes") != -1) {
                        var queryString = {};
                        var InvoiceId = 0;
                        window.location.href.split("?")[2].split("&").forEach(function (pair) {
                            if (pair === "") return;
                            var parts = pair.split("=");
                            if (parts[0] == "InvoiceId")
                                InvoiceId = parts[1];
                        });

                        if (InvoiceId != 0) {
                            $.ajax({
                                url: getInvoiceLockedByIdAPI,
                                data: {
                                    EnvId: localStorageService.get(lsUsrPData).EnvId,
                                    InvoiceId: InvoiceId
                                },
                                async: false,
                                success: function (result) {
                                    InvoiceLockedById = result.CHECKED_OUT_BY_ID;
                                    InvoiceLockedBy = result.CHECKED_OUT_BY;
                                }
                            });
                        }
                    }

                    if (InvoiceLockedById != 0) {
                        if (InvoiceLockedById == localStorageService.get(lsUsrPData).EmployeeId) {
                            localStorageService.remove('LocalStorageReturnUrl');//LSS-7653 - remove return from local storage, before redirecting the user
                            window.location.href = retUrlVal;
                        }
                        else {
                            showLssMessage("Information", "The invoice is locked by  " + InvoiceLockedBy + ". The logged in user will be redirected to the Invoice Home page.", "Information");
                            window.location.href = returnFullUrl('/Invoice/InvoicePhasesHome');
                        }

                    }
                    else {
                        localStorageService.remove('LocalStorageReturnUrl');//LSS-7653 - remove return from local storage, before redirecting the user
                        window.location.href = retUrlVal;
                    }

                }

            }

            // Update options for Cognito
            console.log($scope.auth_code);
            if (apiConfig.IsCognito == true && apiConfig.UseCognitoSignIn == true && $scope.auth_code) {
                options.url = tokenFromCognitoAPI;
                options.data = {
                    code: $scope.auth_code,
                    client_id: apiConfig.CLIENT_ID,
                    grant_type: "authorization_code",
                    redirect_uri: apiConfig.redirect_uri
                };
            }
            $.ajax(options);
        }

        function PasswordIsValid(password) {
            var REGEX_LOWERCASE = RegExp("[a-z]");
            var REGEX_UPPERCASE = RegExp("[A-Z]");
            var REGEX_NUMERIC = RegExp("[\\d]");
            var REGEX_SPECIAL = RegExp("([!#$%&*@\\\\])+");
            var REGEX_SPACE = RegExp("([ ])+");
            var count = 0;
            if (REGEX_LOWERCASE.test(password))
                count++;
            if (REGEX_UPPERCASE.test(password))
                count++;
            if (REGEX_NUMERIC.test(password))
                count++;
            if (REGEX_SPECIAL.test(password))
                count++;
            if (!(!REGEX_SPACE.test(password) && count >= 3)) {
                return false;
            }
            return true;
        }

        function doChangePassword(envId) {
            var chgInputEmail = $('#chgInputEmail').val();
            var chgCurrPassword = $('#chgCurrPassword').val();
            var chgNewPassword = $('#chgNewPassword').val();
            if (PasswordIsValid(chgNewPassword)) {
                $.ajax({
                    url: changePasswordAPI,
                    dataType: "json",
                    type: "POST",
                    data: {
                        envId: envId, userEmail: chgInputEmail, oldPwd: chgCurrPassword, newPwd: chgNewPassword
                    },
                    success: function (result) { // Once the password is changed, login and redirect to default page.
                        if (result === "SUCCESS") {
                            showLssMessage("Change Password", "Password changed successfully.", "information");
                            validateLogin(envId, chgInputEmail, chgNewPassword);
                        }
                        else {
                            showError(result, 'ChangePassword');
                        }
                    },
                    error: function (result) {
                        var errorMessage = "Error occurred while changing the password.";
                        showError(errorMessage, 'ChangePassword');
                    }
                });
            }
            else {
                var errorMsg = "New password does not match the minimum requirement. Password must contain atleast 3 out of lowercase, uppercase, number and special characters(!, #, $, %, &, * or @). There shouldn't be any space in password.";
                showError(errorMsg, 'ChangePassword');
            }
        }

        function getResetPasswordQuestions(envId) {
            var rstInputEmail = $('#resetEmail').val();
            var rstFirstName = $('#resetFirstName').val();
            var rstLastName = $('#resetLastName').val();

            lssAPIFactory.lssAPIConnect("GET", getSecurityAnswersForReset, { envId: envId, userEmail: rstInputEmail, firstName: rstFirstName, lastName: rstLastName })
                .success(function (result) {
                    if (result.length <= 1)
                        return showError("The user is either inactive or does not have secret questions set up (atleast 2).  Please contact your system administrator for assistance", 'ResetPassword');
                    $scope.secretquestions = [];
                    $scope.secretquestions.push(result.splice(Math.floor(Math.random() * result.length), 1)[0]);
                    $scope.secretquestions.push(result.splice(Math.floor(Math.random() * result.length), 1)[0]);
                    $scope.isQuestionDataLoaded = true;
                    $scope.showPanel('ResetPassword');
                    $scope.hideLoading = false;
                });
        }

        function doResetPassword(envId) {
            var rstInputEmail = $('#resetEmail').val();
            var rstFirstName = $('#resetFirstName').val();
            var rstLastName = $('#resetLastName').val();
            var data = {
                envId: envId, userEmail: rstInputEmail, firstName: rstFirstName, lastName: rstLastName,
                question1Id: ($scope.secretquestions && $scope.secretquestions.length >= 2) ? $scope.secretquestions[0].QuestionId : 0,
                answer1: ($scope.secretquestions && $scope.secretquestions.length >= 2) ? $scope.secretquestions[0].Answer : "",
                question2Id: ($scope.secretquestions && $scope.secretquestions.length >= 2) ? $scope.secretquestions[1].QuestionId : 0,
                answer2: ($scope.secretquestions && $scope.secretquestions.length >= 2) ? $scope.secretquestions[1].Answer : ""
            }

            $.ajax({
                url: resetPasswordAPI,
                dataType: "json",
                type: "POST",
                data: data,
                success: function (result) { // Once the password is changed, login and redirect to default page.
                    if (result === "SUCCESS") {
                        showLssMessage("Reset Password", "Password was successfully reset and email has been sent to the provided email address.");
                        $scope.hideLoading = false;
                        $scope.showPanel("Login");
                        $("#signIn").removeAttr('disabled');
                        $scope.ShowEnvPanelForResetPwd = false;
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }
                    }
                    else {
                        showError(result, 'ResetPassword');
                    }
                },
                error: function (result) {
                    var errorMessage = "Error occurred while changing the password.";
                    showError(errorMessage, 'ResetPassword');
                }
            });
        }

        function showError(errorMessage, panelName) {
            $scope.hideLoading = false;
            $scope.showPanel(panelName);
            //$scope.showEnvPanel = false;
            //$scope.showLoginPanel = true;
            var flag = showLssMessage("Error", errorMessage);
            $("#signIn").removeAttr('disabled');
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }
        }

        function getEnvironmentsForSSO(ssoEnv) {
            $.ajax({
                url: updateAPIURLWithData(getEnvironmentAPI, { iEnvId: ssoEnv }),
                dataType: "json",
                success: function (result) {
                    var arrEnvironments = [];
                    if (result.length === 0 || result === undefined) {
                        var errorMsg = "This user credential is not available in any environments OR the account has been locked.";
                        showError(errorMsg, 'Login');
                        return;
                    }
                    if (result !== null && result !== undefined) {
                        $.each(result, function (key, value) {
                            arrEnvironments.push({
                                "EnvID": value.EnvID,
                                "EnvDisplayName": value.EnvDisplayName,
                                "VersionNo": value.VersionNumber,
                                "BuildNo": value.BuildNumber,
                                "SessionTimeout": value.SessionTimeout,
                                "SessionTimeoutWarning": value.SessionTimeoutWarning,
                                "DefaultEmailDomain": value.DefaultEmailDomain
                            });
                        });
                    };
                    
                    $scope.environments = arrEnvironments;
                    localStorageService.add("envdata", arrEnvironments);
                    localStorageService.add("VersionNo", $scope.environments[0].VersionNo);
                    if (apiConfig.IsCognito == true && apiConfig.UseCognitoSignIn == true) {
                        //getSSOEnvDetails();
                        var currentEnv = localStorageService.get("envdata").filter(function (env) {
                            return env.EnvID == localStorageService.get(lsUsrPData).EnvId;
                        });
                        sessionTimeout = currentEnv[0].SessionTimeout;
                        sessionTimeoutWarning = currentEnv[0].SessionTimeoutWarning;
                        timeoutWarning = sessionTimeout - sessionTimeoutWarning;

                        initSession(sessionTimeout, timeoutWarning);
                    }
                        
                    if (!(apiConfig.IsCognito == true && apiConfig.UseCognitoSignIn == true))
                        validateLogin(ssoEnvId, ssoUser, "");
                }
            });
        }


        $scope.GuidelineAccepted = function () {
            var userProfile = localStorageService.get(lsUsrPData);
            if (userProfile == null) $scope.showPanel('Login');
            if ($scope.GuidelineValidKey == 'SHOW_GUIDLINES_ADDITIONAL') $scope.GuidelineAccept = true;

            if ($scope.GuidelineAccept == false) {
                bootbox.dialog({
                    message: 'Law firm guideline must be selected.',
                    title: "Login",
                    buttons: {
                        Yes: {
                            label: "OK",
                            callback: function () {
                                //window.location = returnFullUrl("Login");
                            }
                        }
                    }
                });
            }
            else {
                $scope.hideLoading = true;
                // Need to write data save part for Law firm guideline selected info
                var GuidelineAcceptInd = "N";
                if ($scope.GuidelineAccept == true)
                    GuidelineAcceptInd = "Y";
                $.ajax({
                    url: inserteGuidelineAcceptanceAPI,
                    async: false,
                    dataType: "json",
                    cache: false,
                    data: {
                        iEnvId: userProfile.EnvId,
                        LfGuidelineId: $scope.GuidelineId,
                        iEmpId: userProfile.EmployeeId,
                        iLawFirmId: userProfile.CompanyId,
                        LawFirmAccepted: GuidelineAcceptInd
                    },
                    success: function (data) {
                        $scope.getGuidelineValidKey(userProfile);
                        if ($scope.GuidelineValidKey == 'SHOW_GUIDLINES_ADDITIONAL') {
                            $scope.GetAdditionalDocTypeLst(userProfile);
                            localStorageService.add("lfLoginStatus", "NotCompleted");
                            $scope.showPanel('AdditionalDocuments');
                            $scope.hideLoading = false;
                        }
                        else {
                            $scope.loadLSSHome();
                        }
                    }
                });
            }
        }

        //LSS-6528 - Added function to get SSO parameters from querystring, as they will be received from API
        function setSSOParams() {

            var ssoQueries = {};
            var returnURL = "";
            var code = "";
            var params = location.href.split("?");
            var url = (params.length > 1) ? params[1].split("&") : [];
            //check for query string
            if (url.length >= 1) {

                $.each(url, function (c, q) {
                    var i = q.split('=');
                    ssoQueries[i[0].toString()] = i[1].toString();
                });
                if (ssoQueries['Redirect'] != undefined) redirect = decodeURIComponent(ssoQueries['Redirect']);
                if (ssoQueries['ReturnUrl'] != undefined) returnURL = (ssoQueries['ReturnUrl']);
                if (ssoQueries['code'] != undefined) code = decodeURIComponent(ssoQueries['code']);
                if (ssoQueries['ssoToken'] != undefined) ssoToken = ssoQueries['ssoToken'];
                if (ssoQueries['ssoUser'] != undefined) ssoUser = ssoQueries['ssoUser'];
                if (ssoQueries['ssoEnvId'] != undefined) ssoEnvId = ssoQueries['ssoEnvId'];
                if (ssoQueries['ssoinvoice'] != undefined) ssoinvoice = ssoQueries['ssoinvoice'];
                if (ssoQueries['ssoDocumentId'] != undefined) ssoDocumentId = ssoQueries['ssoDocumentId'];
                if (ssoQueries['ssoClaimNo'] != undefined) ssoClaimNo = ssoQueries['ssoClaimNo'];
                if (ssoQueries['ssoMatterId'] != undefined) ssoMatterId = ssoQueries['ssoMatterId'];
                if (ssoQueries['ssoExpenseId'] != undefined) ssoExpenseId = ssoQueries['ssoExpenseId'];
                if (ssoQueries['ssoStakeHolderId'] != undefined) ssoStakeHolderId = ssoQueries['ssoStakeHolderId'];
                if (ssoQueries['ssoLob'] != undefined) ssoLob = ssoQueries['ssoLob'];
                if (ssoQueries['ssoCoverageCd'] != undefined) ssoCoverageCd = ssoQueries['ssoCoverageCd'];
                if (ssoQueries['ssoErrorMsg'] != undefined) ssoErrorMsg = decodeURIComponent(ssoQueries['ssoErrorMsg']);
                if (ssoQueries['ssoUrl'] != undefined) ssoUrl = decodeURIComponent(ssoQueries['ssoUrl']);
            }
            //LSS-7653 - START - Adding code to hold the return URL in local storage and retrieve it, once the user is authenticated.
            if (redirect == false && returnURL != "") {
                localStorageService.add('LocalStorageReturnUrl', returnURL)
            }
            else if (localStorageService.get('LocalStorageReturnUrl') != null) {
                $scope.LocalStorageReturnUrl = localStorageService.get('LocalStorageReturnUrl');
            }
            //LSS-7653 - END

            if (redirect == false && apiConfig.UseCognitoSignIn == false) {
                //LSS-7653 - Since Return URL is stored in local variable, no need to pass it to SSOLogin API
                //window.location = apiUrl + 'SSOLogin' + (returnURL != "" ? '?ReturnUrl=' + returnURL : '');
                window.location = apiUrl + 'SSOLogin';
                return;
            }
        }
        $scope.getLFGuidelineValidation = function (userProfile) {
            var ValidFlag = false;
            $scope.hideLoading = true;
            $.ajax({
                url: getGuidelineAcceptanceInfoAPI,
                async: false,
                dataType: "json",
                cache: false,
                data: {
                    iEnvId: userProfile.EnvId,
                    iEmpId: userProfile.EmployeeId,
                    iLawFirmId: userProfile.CompanyId
                },
                success: function (data) {
                    $scope.GuidelineId = data.split('#')[0];
                    var ValidMsg = data.split('#')[1];
                    $scope.GuidelineValidKey = ValidMsg;
                    if (ValidMsg != 'NO_GUIDLINES_REQ') {
                        if (ValidMsg == 'NO_GUIDLINES_FOUND') {
                            //$scope.showPanel('Login');
                            //$scope.hideLoading = false;
                            bootbox.dialog({
                                message: 'The guidelines document has not been published. Please reach out to the LSS administrator for assistance.',
                                title: "Login",
                                buttons: {
                                    Yes: {
                                        label: "OK",
                                        callback: function () {
                                            window.location = returnFullUrl("Login");
                                        }
                                    }
                                }
                            });
                        }
                        else {
                            $scope.openGuidelineDocument(userProfile.EnvId);
                            $scope.showPanel('GuidelineAcceptance');
                            $scope.hideLoading = false;
                        }
                        ValidFlag = false;
                    }
                    else {
                        ValidFlag = true;
                    }
                }
            });
            return ValidFlag;
        }

        var formData = new FormData();
        $scope.GetAdditionalDocTypeLst = function (userProfile) {
            $scope.AdditionalDocTypeLst = null;
            $.ajax({
                url: getAdditionalDocTypesAPI,
                async: false,
                dataType: "json",
                cache: true,
                data: {
                    iEnvId: userProfile.EnvId,
                    iEmpId: userProfile.EmployeeId,
                    iLawFirmId: userProfile.CompanyId,
                    iGuidelineId: $scope.GuidelineId
                },
                success: function (data) {
                    $scope.AdditionalDocTypeLst = data;
                    setTimeout(function () {
                        angular.forEach($scope.AdditionalDocTypeLst, function (item, index) {
                            formData = new FormData();
                            $scope.files = [];
                            //var window;
                            $("#filesAdditionalDoc_" + item.Additional_Doc_Id).kendoUpload({
                                async: {
                                    removeUrl: "remove",
                                    autoUpload: false,
                                    withCredentials: false
                                },
                                template: "<div class='file-wrapper'>" +
                                    "File Name: #=name#" +
                                    "<br>File Size: #=size# " +
                                    "<button type='button' class='k-upload-action' style='position: absolute; top: 0; right: 0;'></button>" +
                                    "</div>",
                                multiple: false,
                                localization: {
                                    dropFilesHere: "DropFileHere",
                                    select: 'Select files…' //$scope.Labels.lblInvExpRecUpTtl
                                },
                                remove: onRemove,
                                upload: onUpload,
                                select: onSelect,
                                progress: onProgress,
                                success: onSuccess,
                                cancel: onCancel,
                                error: onError,
                                complete: onComplete,
                            });


                            $scope.files[item.Additional_Doc_Id] = null;
                            function onRemove(e) {
                                var AddId = 0;
                                if (e.sender.name != null)
                                    AddId = e.sender.name.split('_')[1];
                                $.each($scope.files[AddId], function (index, item) {
                                    if ($scope.files[AddId] != null && item.name == e.files[0].name)
                                        $scope.files[AddId].splice(index, 1);
                                });
                                if ($scope.files[AddId] != null && $scope.files[AddId].length == 0)
                                    $scope.files[AddId] = null;
                            }

                            function onError(e) {
                            }

                            function onSelect(e) {
                                //setFiles(e);
                                $scope.filesizeinbytes = e.files[0].size;
                                return CheckFileExtension(e);
                            }

                            function onComplete(e) {
                                e.sender.element.closest('.k-upload').find('.k-upload-status.k-upload-status-total').hide();
                            }
                            function onProgress(e) {

                            }
                            function onCancel(e) {

                            }
                            function onSuccess(e) {
                                e.size = 2000;
                            }
                            function onUpload(e) {
                                var xhr = e.XMLHttpRequest;
                                if (xhr) {
                                    xhr.addEventListener("readystatechange", function (e) {
                                        if (xhr.readyState == 1 /* OPENED */) {
                                            CheckJWTExpirationAndIssueNewToken(); //LSS-7559
                                            var userProfileData = localStorageService.get("userProfileData");
                                            if (userProfileData !== undefined && userProfileData !== null)
                                                xhr.setRequestHeader('Authorization', "Bearer " + userProfileData.Token);
                                        }
                                    });
                                }
                            }

                            function setFilesPro(e) {
                                var AddId = 0;
                                if (e.name != null)
                                    AddId = e.name.split('_')[1];
                                else
                                    AddId = e.sender.name.split('_')[1];

                                $scope.files[AddId] = null;
                                $scope.files[AddId] = []
                                for (var i = 0; i < e.files.length; i++) {
                                    $scope.files[AddId].push(e.files[i])
                                    if (($scope.files[AddId][i].size / 1024) / 1024 > 1) {
                                        $scope.files[AddId][i].size = (($scope.files[AddId][i].size / 1024) / 1024).toFixed(2) + " MB";
                                    }
                                    else if ($scope.files[AddId][i].size > 1000) {
                                        $scope.files[AddId][i].size = ($scope.files[AddId][i].size * 0.001).toFixed(2) + " KB"
                                    }
                                    else
                                        $scope.files[AddId][i].size = $scope.files[AddId][i].size + " bytes"
                                }

                            };

                            function CheckFileExtension(e) {
                                FileMaxSize = 12 * 1024 * 1024;
                                var isValid = true;
                                var files = e.files;
                                var FileExtension = null
                                if (files !== null) {
                                    var extension = files[0].extension;
                                    if (extension != null)
                                        FileExtension = e.files[0].extension.toLowerCase();
                                    else
                                        FileExtension = "." + e.files[0].name.split(".")[e.files[0].name.split(".").length - 1];

                                }
                                isFileSelected = true;
                                var message = "";
                                if (FileFilter.indexOf(FileExtension) == -1) {
                                    message = message + "\u2022" + " " + e.files[0].name + " " + '- Invalid File Extension<br />'
                                    setTimeout(function () {
                                        showLssNotification('', message, 'warning');
                                    }, 500);

                                    e.preventDefault();
                                    isValid = false;

                                }
                                else if (($scope.filesizeinbytes > FileMaxSize) == 1) {
                                    message = message + "\u2022" + " " + e.files[0].name + " file size exceeds the maximum limit. Maximum file size upload is " + FileMaxSize / (1024 * 1024) + ' MB.<br />'
                                    setTimeout(function () {
                                        showLssNotification("", message, 'warning');
                                    }, 500);

                                    e.preventDefault();
                                    isValid = false;
                                }
                                else {
                                    setFilesPro(e);
                                }

                                return isValid;
                            }

                            $scope.setFiles = function (element) {
                                $scope.filesizeinbytes = element.files[0].size;
                                var isValied = CheckFileExtension(element);
                                if (isValied) {
                                    $scope.$apply(function (scope) {
                                        $scope.files1 = []
                                        for (var i = 0; i < element.files.length; i++) {
                                            $scope.files1.push(element.files[i])
                                        }
                                        formData.delete("file");
                                        formData.append("file", $scope.files1[0]);
                                    });
                                }
                            };
                        });
                        $scope.hideLoading = false;
                    }, 2000);

                }
            });
        }

        $scope.openGuidelineDocument = function (envId) {
            $http({
                method: 'GET',
                cache: false,
                url: "" + openGuidelineDocumentAPI + "?iEnvId=" + envId,
                responseType: 'arraybuffer',
                headers: {
                    'Content-Type': 'application/json; charset=utf-8'
                }
            }).success(function (data, status, headers) {
                //loadPdfReportfromPDFByte($scope.dataPDF, '#pdfContainer');


                // Example byte array (this should be your actual byte array)
                const byteArray = new Uint8Array([data.byteLength]);

                // Convert byte array to Blob
                const blob = new Blob([data], { type: 'application/pdf' });

                // Create a URL for the Blob
                const url = URL.createObjectURL(blob);

                // Set the iframe source to the Blob URL
                document.getElementById('pdfViewer').src = url;

                // Optional: Revoke the object URL after it's used to free memory
                // URL.revokeObjectURL(url); // Uncomment if you want to revoke after display

            }).error(function (data, status) {
                console.log("Request failed with status: " + status);
            });

        }
        $scope.GetGuidelineAcceptanceDetails = function (userProfile) {
            $.ajax({
                url: GetGuidelineAcceptanceDetailsAPI,
                async: false,
                dataType: "json",
                cache: true,
                data: {
                    iEnvId: userProfile.EnvId,
                    iEmpId: userProfile.EmployeeId,
                    iLawFirmId: userProfile.CompanyId,
                    iGuidelineId: $scope.GuidelineId
                },
                success: function (data) {
                    if (data != null) {
                        $scope.GuidelineId = data[0].Guideline_Id;
                        $scope.GuidelineAcceptedId = data[0].Guideline_Accepted_Id;
                    }
                }
            });
        }

        $scope.getGuidelineValidKey = function (userProfile) {
            $.ajax({
                url: getGuidelineAcceptanceInfoAPI,
                async: false,
                dataType: "json",
                cache: false,
                data: {
                    iEnvId: userProfile.EnvId,
                    iEmpId: userProfile.EmployeeId,
                    iLawFirmId: userProfile.CompanyId
                },
                success: function (data) {
                    $scope.GuidelineId = data.split('#')[0];
                    var ValidMsg = data.split('#')[1];
                    $scope.GuidelineValidKey = ValidMsg;
                }
            });
        }
        $scope.AdditionalDocsSave = function () {
            let bADocSave = $('#btnADocSave').prop('disabled');
            if (bADocSave == false) {
                $('#btnADocSave').prop('disabled', true);
                var profileData = localStorageService.get(lsUsrPData);
                $scope.GetGuidelineAcceptanceDetails(profileData);
                var isValidAll = true;
                angular.forEach($scope.AdditionalDocTypeLst, function (item, index) {
                    if ($scope.files[item.Additional_Doc_Id] == "Files") {
                        $scope.files[item.Additional_Doc_Id] = null;
                    }
                    //file additional documents upload part start
                    var lfAdditionalDocsValidator = $("#lfAdditionalDocs_" + item.Additional_Doc_Id).kendoValidator({
                        rules: {
                            DocumentNameRule: function (input) {
                                var isValid = true;
                                var documentNameVal = $("#DocumentName_" + item.Additional_Doc_Id).val();
                                if (input.is("[name=DocumentName_" + item.Additional_Doc_Id + "]")) {
                                    if (typeof documentNameVal == null || documentNameVal == "")
                                        isValid = false;
                                }
                                return isValid;
                            },
                            DescriptionRule: function (input) {
                                var isValid = true;
                                var descriptionVal = $("#Description_" + item.Additional_Doc_Id).val();
                                if (input.is("[name=Description_" + item.Additional_Doc_Id + "]")) {
                                    if (typeof descriptionVal == null || descriptionVal == "")
                                        isValid = false;
                                }
                                return isValid;
                            },
                            fileRule: function (file) {
                                var isValid = true;
                                if ($scope.files[item.Additional_Doc_Id] == null) {
                                    if (!file.is("[name=AuthoredDate_" + item.Additional_Doc_Id + "]")
                                        && !file.is("[name=Description_" + item.Additional_Doc_Id + "]")
                                        && !file.is("[name=DocumentName_" + item.Additional_Doc_Id + "]")
                                        && !file.is("[name=AuthorBy_" + item.Additional_Doc_Id + "]")
                                        && !file.is("[name=Keywords_" + item.Additional_Doc_Id + "]")) {
                                        isValid = false;
                                        $('#filesAdditionalDoc_' + item.Additional_Doc_Id).attr('validationMessage', 'No file Chosen');
                                    }
                                }
                                return isValid;
                            },
                            AuthoredDateRule: function (input) {
                                var isValid = true;
                                var AuthoredDateVal = $("#AuthoredDate_" + item.Additional_Doc_Id).val();
                                if (input.is("[name=AuthoredDate_" + item.Additional_Doc_Id + "]")) {
                                    if (typeof AuthoredDateVal == null || AuthoredDateVal == "")
                                        isValid = false;
                                    if (typeof AuthoredDateVal != "" && !isValidDate(AuthoredDateVal)) {
                                        isValid = false;
                                    }
                                }
                                return isValid;
                            }
                        },
                        messages: {
                            DocumentNameRule: "You have not entered document name.",
                            DescriptionRule: "You have not entered description.",
                            fileRule: "No file Chosen",
                            AuthoredDateRule: "Authored Date is required."
                            //AuthorByRule: $scope.Labels.AuthorByReq,
                            //KeywordsRule: $scope.Labels.KeywordsReq
                        }
                    }).data("kendoValidator");
                    if (!lfAdditionalDocsValidator.validate()) {
                        isValidAll = false;
                        return false;
                    }
                });

                if (isValidAll) {
                    $scope.hideLoading = true;
                    $scope.AddDocsSaved = false;
                    var loopCount = 0;
                    let loopCnt = 0;
                    let loopTimeOut = 0;
                    let totalFiles = $scope.AdditionalDocTypeLst.length;
                    if (totalFiles > 1)
                        loopTimeOut = totalFiles * 5000;
                    angular.forEach($scope.AdditionalDocTypeLst, function (item, index) {
                        var txtDocumentName = $("#DocumentName_" + item.Additional_Doc_Id).val();
                        var txtKeywords = $("#Keywords_" + item.Additional_Doc_Id).val();
                        var txtAuthorBy = $("#AuthorBy_" + item.Additional_Doc_Id).val();

                        var dtAuthoredDate = $("#AuthoredDate_" + item.Additional_Doc_Id).data("kendoDatePicker");
                        var dtAuthoredDateValue = dtAuthoredDate.value();
                        var dtAuthoredDate = kendo.toString(dtAuthoredDateValue, "MM/dd/yyyy");

                        var dtActivationDate = $("#ActivationDate_" + item.Additional_Doc_Id).data("kendoDatePicker");
                        var dtActDateValue = dtActivationDate.value();
                        if (dtActDateValue == '' || dtActDateValue == null)
                            dtActDateValue = "01/01/1900";
                        var dtActivationDate = kendo.toString(dtActDateValue, "MM/dd/yyyy");

                        var dtExpirationDate = $("#ExpirationDate_" + item.Additional_Doc_Id).data("kendoDatePicker");
                        var dtExpirDateValue = dtExpirationDate.value();
                        if (dtExpirDateValue == '' || dtExpirDateValue == null)
                            dtExpirDateValue = "12/31/2049";
                        var dtExpirationDate = kendo.toString(dtExpirDateValue, "MM/dd/yyyy");

                        var fileDescription = $("#Description_" + item.Additional_Doc_Id).val();
                        var fileName = "";
                        var fileBytes = 0;
                        var foldNumber = 0;

                        var fileContentType = "";
                        var fileContentLength = 0;
                        var fileExtension = "";
                        if ($scope.files != null) {
                            fileName = $scope.files[item.Additional_Doc_Id][0].name;
                            fileName = fileName.replace(/[^\w\s\.\-\+\,\'\(\)\$]/gi, '');
                            fileBytes = $scope.files[item.Additional_Doc_Id][0].size;
                            fileContentType = $scope.files[item.Additional_Doc_Id][0].rawFile.type;
                            fileContentLength = $scope.filesizeinbytes;
                            var len = $scope.files[item.Additional_Doc_Id][0].extension.length;
                            fileExtension = ($scope.files[item.Additional_Doc_Id][0].extension.toLowerCase()).substring(1, len);
                            if (fileContentType === "" && $scope.files[item.Additional_Doc_Id][0].extension === ".msg") { fileContentType = "application/x-msg"; }
                        }
                        else {

                            var txtDocumentName = "";
                            var txtKeywords = "";
                            var txtAuthorBy = "";
                            var dtActivationDate = "";
                            var dtExpirDateValue = "";
                            var fileDescription = "";
                        }
                        //console.log('loopCnt: ' + loopTimeOut * loopCnt);
                        setTimeout(function () {
                            $http.post(insertAdditionalDocumentAPI, formData,
                                {
                                    withCredentials: false,
                                    headers: { 'Content-Type': undefined },
                                    transformRequest: angular.identity,
                                    async: false,
                                    params: {
                                        iEnvId: profileData.EnvId, lfGuidelineId: $scope.GuidelineId, lfGuidelineAcceptedId: $scope.GuidelineAcceptedId, AdditionalDocTypeId: item.Additional_Doc_Id, sDocName: txtDocumentName, sFileName: fileName,
                                        sAuthored_Dt: dtAuthoredDate, sActivation_Dt: dtActivationDate, sExpiration_Dt: dtExpirationDate, sAuthorName: txtAuthorBy, sFileDesc: fileDescription, sFileKeywords: txtKeywords,
                                        sContent_Type: fileContentType, iContent_Length: fileContentLength, sFile_Ext: fileExtension, iEmpid: profileData.EmployeeId
                                    }
                                })
                                .success(function (result) {
                                    loopCount = loopCount + 1;
                                    $scope.AddDocsSaved = true;
                                    localStorageService.add("lfLoginStatus", "NotCompleted");
                                    if ($scope.AdditionalDocTypeLst.length == loopCount) {
                                        $scope.loadLSSHome();
                                    }
                                })
                                .error(function (result) {
                                    $('#btnADocSave').prop('disabled', false);
                                    $scope.AddDocsSaved = false;
                                    $scope.hideLoading = false;
                                    showLssNotification('', result.responseText, 'Error');
                                });
                        }, loopTimeOut * loopCnt);
                        loopCnt = loopCnt + 1;
                    });

                }
                else { $('#btnADocSave').prop('disabled', false); }

            }
        }

        $scope.AdditionalDocsCancel = function (e) {
            angular.forEach($scope.AdditionalDocTypeLst, function (item, index) {
                $("#Description_" + item.Additional_Doc_Id).val(null);
                $("#AuthorBy_" + item.Additional_Doc_Id).val(null);
                $("#Keywords_" + item.Additional_Doc_Id).val(null);
                $("#AuthoredDate_" + item.Additional_Doc_Id).data("kendoDatePicker").value(null);
                $("#ActivationDate_" + item.Additional_Doc_Id).data("kendoDatePicker").value(null);
                $("#ExpirationDate_" + item.Additional_Doc_Id).data("kendoDatePicker").value(null);
                $(".k-widget.k-upload").find("ul").remove();
                $scope.files[item.Additional_Doc_Id] = "Files";

            });
            $scope.showPanel('AdditionalDocuments');
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }

        }
        //  });
        //file additional documents upload part end

    }]);

function onInput(input) {
    input.setCustomValidity("");

    if (input.type == "email") {
        if (input.validity.patternMismatch) {
            input.setCustomValidity("E-mail format invalid.");
        }
        if (input.validity.typeMismatch) {
            input.setCustomValidity("An e-mail address must be given.");
        }
    }
    return true;
};
//LSS-5602 - Added function to reset SSO Params in case call to Validate Login fails.
function ResetSSOParams() {
    if (ssoToken !== '') {
        ssoToken = '';
        ssoUser = '';
        ssoEnvId = '';
        ssoinvoice = '';
        ssoDocumentId = '';
        ssoClaimNo = '';
        ssoUrl = '';
        ssoMatterId = '';
        ssoStakeHolderId = '';
        ssoLob = '';
        ssoCoverageCd = '';
        ssoExpenseId = '';
    }
}