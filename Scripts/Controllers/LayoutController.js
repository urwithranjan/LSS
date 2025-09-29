$(function () {
    createCookie();
});

//var lssMvcApp;
lssMvcApp.controller('layoutHeadController', ['$scope', 'commonLssService', '$http', function ($scope, commonLssService, $http) {
    $scope.cssUrl = "Content/css/themes/layout-azure.css";
    $scope.title = commonLssService.getTitle;
    
    $scope.navigateToPopUp = function () {
        return commonLssService.currentPopUpUrl;
    }
    GetProfilePhoto();

    FileMaxSize = commonLssService.getSystemParentCompanyOptions()[0].DocMaxSizeUpload * 1024 * 1024;
    if (FileMaxSize == 0 || FileMaxSize == "")
        FileMaxSize = 12 * 1024 * 1024;

    function GetProfilePhoto() {
        $http({
            method: 'POST',
            cache: false,
            async: true,
            url: "" + GetProfilePhotoAPI + "?envId=" + localStorageService.get("userProfileData").EnvId + "&empid=" + localStorageService.get("userProfileData").EmployeeId,
            responseType: 'arraybuffer',
            headers: {
                'Content-Type': 'image/png'
            }

        }).success(function (data, status, headers) {
            var arrayBufferView = new Uint8Array(data);
            var blob = new Blob([arrayBufferView], { type: "image/jpeg" });
            if (blob.size > 0) {
                var urlCreator = window.URL || window.webkitURL;
                var imageUrl = urlCreator.createObjectURL(blob);
                $(".ProfileImage").attr('src', imageUrl)
            }
        });

    }
    $scope.vDir = "/" + vDir;
    var cssThemesId = localStorageService.get("userProfileData").CssThemesId;
    if (cssThemesId === 0) {
        cssThemesId = 1;
    }


    var cssThemesObject = $.grep(localStorageService.get("CssThemes"), function (e) { return e.CssThemesId === cssThemesId; });
    if (typeof cssThemesObject !== 'undefined' && cssThemesObject.length > 0) {
        var cssSwitcher = $("#cssSwitcher");
        if (cssSwitcher !== null && typeof cssSwitcher !== 'undefined') {
            $scope.cssUrl = returnFullUrl(cssThemesObject[0].CssThemesPath);
            $("#cssSwitcher").prop("href", $scope.cssUrl);
        }
    }
}]);

(function (angular) {
    'use strict';
    updateTokens(); //Check to make sure we have a valid session, otherwise, redirect to login screen.
    //lssMvcApp = angular.module('lssMvcApp', ['kendo.directives']);

    CommonLabels = GetScreenLocalizationLabels("CommonScript");
    
    lssMvcApp.controller('layoutController', ['$scope', '$route', '$templateCache', '$http', 'commonLssService', function ($scope, $route, $templateCache, $http, commonLssService) {
        $scope.OutlookInstallerPath = root + "Outlook/DXC Assure Legal Outlookx64.zip"
        var formData = new FormData();
        $scope.CommonLabels = GetScreenLocalizationLabels("CommonScreenResources");
        $scope.SearchRequests = [];
        $scope.loadingshow = false;
        $scope.Isactivity = false;
        $scope.quickAccessHeaderData = {};
        //Profile
        $scope.Viewprofile = function () {
            var url = "/UserProfile/Profile";
            redirectToUrl(returnFullUrl(url), false);
        }
        //Profile

        var systemParentCoOptions = commonLssService.getSystemParentCompanyOptions();
        $scope.EnableLegalFeatures = systemParentCoOptions[0].EnableLegalFeatures;
        $scope.RequireGuidelineAcceptancInd = systemParentCoOptions[0].RequireGuidelineAcceptancInd;
        var parentcompany = commonLssService.getParentCompany();
        $scope.EnableCourt = parentcompany[0].ENABLE_LEGAL_DATA_ANALYTICS;

        $http({
            method: 'GET',
            cache: false,
            async: true,
            url: "" + GetNotificationTodoAPI + "?envId=" + localStorageService.get("userProfileData").EnvId + "&empid=" + localStorageService.get("userProfileData").EmployeeId
        }).success(function (data, status, headers) {
            $scope.Notificationcount = data;
        });


        $scope.GoToDo = function () {
            if ($scope.Notificationcount > 0) {
                var url = returnFullUrl("/Tools/Todo");
                window.location.href = url;
                localStorageService.add("NotificationFlag", 'Y');
            }
            else {
                $scope.Isactivity = true;
            }
        }

        function addPreview(file) {
            var raw = file;
            var reader = new FileReader();

            if (raw) {
                reader.onloadend = function () {
                    $(".image-preview1").attr("src", this.result);
                    $(".ProfileImage").attr("src", this.result);
                };

                reader.readAsDataURL(raw);
            }
        }

        //  File Upload
        $("#files").kendoUpload({
            async: {
                removeUrl: "remove",
                saveUrl: "save",
                autoUpload: false,
                withCredentials: false

            },
            multiple: false,
            localization: {
                dropFilesHere: $scope.CommonLabels.lblDropFile,
                select: $scope.CommonLabels.lblSelectProfile,
                uploadSelectedFiles: $scope.CommonLabels.lblSetProfile,
                clearSelectedFiles: $scope.CommonLabels.lblClearProfile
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


        function onRemove(e) {

        }

        function onError(e) {
        }

        function onSelect(e) {
            //var message = "";
            //if ((e.files[0].size > FileMaxSize) || (FileFilter.indexOf(e.files[0].extension)) == -1) {
            //    message = message + "\u2022" + " " + e.files[0].name + " " + '- Invalid File<br />'
            //    setTimeout(function () {
            //        bootbox.alert({
            //            message: message, title: "Warning", className: "Upload"
            //        });
            //    }, 500);

            //    e.preventDefault();
            //    $scope.isValid = false;

            //}
            if (!$scope.isValid) {
                e.preventDefault();
                $(".k-upload-files").remove();
            }



        }

        function onComplete(e) {
        }
        function onProgress(e) {
        }
        function onCancel(e) {

        }
        function onSuccess(e) {

        }
        function onUpload(e) {
            $scope.loadingshow = true;
            $http.post(InsertUpdateProfileDataAPI, formData,
                {
                    withCredentials: false,
                    headers: { 'Content-Type': undefined },
                    transformRequest: angular.identity,
                    params: {
                        iEnvId: localStorageService.get("userProfileData").EnvId,
                        Empid: localStorageService.get("userProfileData").EmployeeId,
                        imageName: e.files[0].name,
                        ContentType: e.files[0].rawFile.type,
                        imageSize: e.files[0].size,
                    }
                })
                .success(function (result) {
                    $(".k-upload-files").remove();
                    $(".image-preview1").attr("src", "content/images/appicons/OC_employee.png");
                    $("#uploadsection .close").click()
                    showLssNotification($scope.CommonLabels.LegalSolutionsSuite, $scope.CommonLabels.Profileupdatemsg);
                    $scope.loadingshow = false;
                })
                .error(function (result) {
                });
        }
        $scope.setFiles = function (element) {
            if ($scope.CheckFileExtension(element)) {

                $scope.files1 = []
                for (var i = 0; i < element.files.length; i++) {
                    $scope.files1.push(element.files[i])
                }
                delete formData.file;
                formData.append("file", $scope.files1[0]);
                setTimeout(function () {
                    addPreview(element.files[0]);
                });
            }
        };

        $scope.CheckFileExtension = function (e) {
            $scope.isValid = true;
            var files = e.files;
            if (files !== null) {
                var extension = files[0].name.split(".");;
                var FileSize = 2;
                if (Math.round((files[0].size / 1024) / 1024) > FileSize) {
                    showLssMessage($scope.CommonLabels.LegalSolutionsSuite, $scope.CommonLabels.fileexeed)
                    $scope.isValid = false;
                }
                else if (extension[1].toUpperCase() == "JPEG" || extension[1].toUpperCase() == "JPG" || extension[1].toUpperCase() == "PNG") {
                }
                else {
                    showLssMessage($scope.CommonLabels.LegalSolutionsSuite, extension[1] + " " + $scope.CommonLabels.Extension)
                    $scope.isValid = false;

                }
            }
            //var message = "";
            //if (FileFilter.indexOf(e.files[0].extension) == -1) {
            //    message = message + "\u2022" + " " + e.files[0].name + " " + '- Invalid File<br />'
            //    setTimeout(function () {
            //        bootbox.alert({
            //            message: message, title: "Warning", className: "Upload"
            //        });
            //    }, 500);

            //    e.preventDefault();
            //    isValid = false;

            //}
            return $scope.isValid;
        }

        $scope.LawfirmUser = (localStorageService.get("userProfileData").CompanyTypeCode === 'L');

        angular.element(document).ready(function () {
            $('body').bind('click', function (e) {
                if (typeof e !== 'undefined' && e.target.id != 'quickMenu' && e.target.id != 'mySidenav' && !$(e.target).hasClass('remove-sublink') && !$(e.target).hasClass('caret') && !$(e.target).hasClass('collapseControll')) {
                    let mySidenav = document.getElementById("mySidenav");
                    if (typeof mySidenav !== 'undefined' && mySidenav.style.width.substr(0, 1) > 0) {
                        $scope.closeNav();
                    }
                }
                if ($('#GlobalSearchResults').is(":visible") && e.target.id !== 'GlobalSearchResults' && e.target.id !== 'GlobalSearchTextbox' && e.target.localName !== 'li') {
                    $('#GlobalSearchResults').hide();
                }
                //else {
                //    $('#GlobalSearchTextbox').val('');
                //}
            });
            //Added for Globel Search
            var submitIcon = $('.searchbox-icon');
            var inputBox = $('.searchbox-input');
            var searchBox = $('.searchbox');
            var isOpen = false;
            submitIcon.click(function () {
                if (isOpen == false) {
                    searchBox.addClass('searchbox-open');
                    inputBox.focus();
                    isOpen = true;
                } else {
                    searchBox.removeClass('searchbox-open');
                    inputBox.focusout();
                    isOpen = false;
                    $('#GlobalSearchTextbox').val('');
                }
            });
            submitIcon.mouseup(function () {
                return false;
            });
            searchBox.mouseup(function () {
                return false;
            });
            $(document).mouseup(function () {
                if (isOpen == true) {
                    $('.searchbox-icon').css('display', 'block');
                    submitIcon.click();
                }
            });

            var queryDict = {}
            document.location.search.substr(1).split("&").forEach(function (item) {
                queryDict[item.split("=")[0]] = item.split("=")[1]
            });
            if (queryDict.popup) {
                document.location.href = "#" + queryDict.popup;
                return;
            }
            if (document.location.hash == "")
                if (document.location.href[document.location.href.length - 1] == "/")
                    document.location.href = document.location.href + "#/";
                else
                    document.location.href = document.location.href + "/#/";
        });

        $scope.headerData = localStorageService.get("HeaderData");

        if ($scope.RequireGuidelineAcceptancInd == "N") {
            $scope.headerData.links.Administration.sub = $scope.headerData.links.Administration.sub.filter(function (obj) {
                return obj.key !== "LFC";
            });
            $scope.headerData.links.Administration.sub = $scope.headerData.links.Administration.sub.filter(function (obj) {
                return obj.key !== "LFGA";
            });
        }

        //$.ajax({
        //    url: commonHelpDetailsAPI,
        //    data: {
        //        iEnvID: localStorageService.get("userProfileData").EnvId
        //    },
        //    async: false,
        //    success: function (result) {
        //        $.each(result, function (i, item) {
        //            item.DocPath = window.location.protocol + '//' + window.location.host + '/' + item.DocPath;
        //        });
        $scope.helpDetails = localStorageService.get("HelpDetails");
        //    }
        //});

        $scope.cssThemes = localStorageService.get("CssThemes");

        $scope.SwitchTheme = function ($event, cssThemesId, cssThemesPath) {
            $event.preventDefault();
            var cssSwitcher = $("#cssSwitcher");
            if (cssSwitcher !== null && typeof cssSwitcher !== 'undefined') {
                cssSwitcher[0].href = returnFullUrl(cssThemesPath);
            }
            $scope.SaveChosenTheme(cssThemesId);
        };

        $scope.SaveChosenTheme = function (cssThemesId) {
            var userProfile = localStorageService.get("userProfileData");
            userProfile.CssThemesId = cssThemesId;
            localStorageService.add("userProfileData", userProfile);

            $.ajax({
                url: setChosenCssThemeAPI,
                data: {
                    iEnvID: localStorageService.get("userProfileData").EnvId,
                    iEmployeeId: localStorageService.get("userProfileData").EmployeeId,
                    iCssThemesId: cssThemesId
                },
                async: false,
            });
        };
        $scope.GlobalSearch = function () {
            $scope.searchValue = $("#GlobalSearchTextbox").val();
            var companyId = 0;
            if (localStorageService.get("userProfileData").CompanyTypeCode === 'L') {
                companyId = localStorageService.get("userProfileData").CompanyId;
            }


            if ($scope.searchValue.length > 2) {
                if ($scope.oldSearchValue !== $scope.searchValue) {
                    $scope.oldSearchValue = $scope.searchValue;
                    kendo.ui.progress($('#GlobalSearchResults'), true);
                    $('#GlobalSearchResults').show();
                    $scope.searchValue = $("#GlobalSearchTextbox").val();
                    localStorageService.add("GloablsearchValue", $scope.searchValue);
                    var xhr = $.ajax({
                        url: globalSearchAPI,
                        data: {
                            iEnvID: localStorageService.get("userProfileData").EnvId,
                            parameters: $scope.GetAjaxParameters()
                        },
                        success: function (data, textStatus, xhr) {
                            if (typeof xhr.uniqueId !== 'undefined') {
                                var index = $scope.SearchRequests.indexOf(xhr.uniqueId);
                                if (index > -1) {
                                    if (index + 1 === $scope.SearchRequests.length) {
                                        kendo.ui.progress($('#GlobalSearchResults'), false);
                                        $scope.SearchResult = data;
                                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                            $scope.$apply();
                                        }
                                        $scope.SearchRequests = [];
                                    }
                                    else {
                                        $scope.SearchRequests.splice(index, 1);
                                    }
                                }
                            }
                        },
                        error: function (data, textStatus, xhr) {
                            kendo.ui.progress($('#GlobalSearchResults'), false);
                            $('#GlobalSearchResults').hide();
                        },
                        async: true,
                    });
                    var timestamp = new Date().getUTCMilliseconds();
                    xhr.uniqueId = timestamp;
                    $scope.SearchRequests.push(timestamp);
                }
                else {
                    $('#GlobalSearchResults').show();
                }
            }
            else {
                $('#GlobalSearchResults').hide();
            }
        };

        $scope.GetAjaxParameters = function () {
            return kendo.stringify({
                searchValue: $scope.searchValue,
                searchMethod: $scope.searchMethod,
            });
        };

        $scope.ResultClick = function ($event, type, id, Phase, Milestone) {
            var tr = $("#GlobalSearchTextbox").val();
            $event.preventDefault();
            var url = '';
            var phase = '';
            if (id === 'showMore') { // Go to Global Search page
                url = 'Common/GlobalSearch';
            }
            else { // Go to a landing page
                switch (type) {
                    case 'c': //Claim      
                        url = 'Admin/Claimlist';
                        break;
                    case 'd': //Documents
                        url = 'Common/GlobalSearch'; //////////////Has to be checked!
                        break;
                    case 'i': //Invoices 
                        if (localStorageService.get("userProfileData").CompanyTypeCode === 'L') {
                            if (Phase == 'RES') {
                                url = 'Invoice/ResponseHome';
                            }
                            else if (Milestone == 'RCO') {
                                url = 'Invoice/AppealHome';
                            }
                            else {

                                url = 'Common/GlobalSearch';
                            }
                        }
                        else {

                            if (Milestone == 'FIN' || Milestone == 'RCO' || Milestone == 'RECAP' || Phase == '' || Phase == 'RVN' || Phase == 'RPT') {

                                url = 'Common/GlobalSearch';
                            } else
                                url = 'Invoice/InvoicePhasesHome';
                        }
                        localStorageService.add("SearchInvoiceID", id);
                        localStorageService.add("invPhaseCode", Phase);
                        break;
                    case 'm': //Matters
                        url = 'Matter/Matter/MatterInfo/' + id + ',' + localStorageService.get("userProfileData").CompanyId;
                        redirectToUrl(returnFullUrl(url), false);
                        return;
                    case 'p': //People
                        var ids = id.split('|');
                        if (ids.length > 1) {
                            if (ids[2] === "L") {
                                url = 'Admin/Lawfirm';
                            }
                            else {
                                url = 'Admin/Division';
                            }
                        }
                        else {
                            url = 'Common/SearchDirectory';
                            localStorageService.add("SearchPeopleID", ids);
                        }
                        break;
                }
            }
            $scope.GoToGlobalSearch(url, type, id);
        };
        function getCookie(name) {

            const regex = new RegExp(`(^| )${name}=([^;]+)`)
            const match = document.cookie.match(regex)
            if (match) {
                return match[2]
            }

        }

        $scope.GoToGlobalSearch = function (url, type, id) {
            //           var form = $('<form action="' + returnFullUrl(url) + '" method="post">' +
            //'<input type="hidden" name="id" value="' + id + '" />' +
            //'<input type="hidden" name="type" value="' + type + '" />' +
            //'<input type="hidden" name="searchValue" value="' + $("#GlobalSearchTextbox").val() + '" />' +
            //'<input type="hidden" name="Matterflag" value="Y" />' +
            //'</form>');
            //           $('body').append(form);
            //           form.submit();
            var url = returnFullUrl(url) + '/' + id + ',' + type + ',' + $("#GlobalSearchTextbox").val() + ',Y';
            var tr = $("#GlobalSearchTextbox").val();
            window.location.href = url;
        };
        function NavigateSisenseAfterAuthorization(navigationUrl) {
            debugger;
            const params = {
                envId: localStorageService.get("userProfileData").EnvId,
                username: localStorageService.get("userProfileData").UserEmail
            };

            $.ajax({
                url: getSisenseAccessStatus,
                type: 'GET',
                data: params,
                dataType: 'json',
                success: function (response) {
                    if (response.Data) {
                        var win = window.open(navigationUrl, "_blank");
                        win.focus();
                    } else {
                        bootbox.dialog({ message: "User Account: " + localStorageService.get("userProfileData").UserEmail + "- Not authorized.", title: "Legal Solution Suite" });
                    }
                    if (!(response.Error === null || response.Error === "")) {
                        console.error('There was an error with the AJAX request:', response.Error);
                    }
                },
                error: function (xhr, status, error) {
                    console.error('There was an error with the AJAX request:', error);
                }
            });
        }

        $scope.getMenuName = function (text, $event) {
            localStorageService.add("InvoiceHomepageRowIndex", 1);
            localStorageService.add("NavigateToLI", "No");
            $("#navbar").removeClass("in");
            $scope.closeNav();
            var invoicePhasesHomeUrl = returnFullUrl("/Invoice/InvoicePhasesHome/");
            var currentlyInvoicePhaseHome = window.location.href == invoicePhasesHomeUrl;
            var LitigationScanscreen = returnFullUrl("/Matter/MatterInformation/LitigationScan/");
            var currentlyLitigationScanscreen = window.location.href == LitigationScanscreen;
            var toInvoicePhaseHome = false;
            var Courts = false;
            switch (text) {
                case "Analysis":
                case "Une analyse":
                    {
                        localStorageService.add("invPhaseCode", "ANA");
                        localStorageService.add("invPhaseName", text);
                        toInvoicePhaseHome = true;
                        break;
                    }
                case "QA Review":
                case "Examen de la qualité":
                    {
                        localStorageService.add("invPhaseCode", "RVW");
                        localStorageService.add("invPhaseName", text);
                        toInvoicePhaseHome = true;
                        break;
                    }
                case "Resolution":
                case "Résolution":
                    {
                        localStorageService.add("invPhaseCode", "RES");
                        localStorageService.add("invPhaseName", text);
                        toInvoicePhaseHome = true;
                        break;
                    }
                case "Finalization":
                case "Finalisation":
                    {
                        localStorageService.add("invPhaseCode", "FIN");
                        localStorageService.add("invPhaseName", text);
                        toInvoicePhaseHome = true;
                        break;
                    }
                case "Reconsideration":
                case "Réexamen":
                    {
                        localStorageService.add("invPhaseCode", "IRE");
                        localStorageService.add("invPhaseName", text);
                        toInvoicePhaseHome = true;
                        break;
                    }
                case "Chubb QA Review":
                    {
                        localStorageService.add("invPhaseCode", "RVW");
                        localStorageService.add("invPhaseName", text);
                        toInvoicePhaseHome = true;
                        break;
                    }
                case "Business Objects":
                    {
                        $event.target.removeAttribute('href');
                        if (localStorageService.get("userProfileData").CompanyTypeCode === 'L') {
                            bootbox.dialog({ message: "User Account: " + localStorageService.get("userProfileData").UserId + "- Not authorized to use Business Objects.", title: "Legal Solution Suite" });
                        }
                        else {
                            $.ajax({
                                url: getBusinessObjectsAPI,
                                dataType: "json",
                                data: {
                                    envId: localStorageService.get("userProfileData").EnvId,
                                    UserID: localStorageService.get("userProfileData").UserId
                                },
                                async: false,
                                cache: false,
                                success: function (result) {
                                    var busObjAct = result.split("|");
                                    if (busObjAct[0] == "ERROR" || busObjAct[0] == "FAILURE")
                                        bootbox.dialog({ message: "Business Object System Error", title: "Legal Solution Suite" });
                                    else
                                        if (busObjAct[0] == "")
                                            bootbox.dialog({ message: "User Account: " + localStorageService.get("userProfileData").UserId + " - Not authorized to use Business Objects.", title: "Legal Solution Suite" });
                                        else {
                                            var NewLoc = busObjAct[2] + "?user=" + busObjAct[0] + "&pass=" + busObjAct[1];
                                            var win = window.open(NewLoc, '_blank');
                                            win.focus();
                                        }

                                },
                                error: function (result) {
                                    bootbox.dialog({ message: "Business Object System Error", title: "Legal Solution Suite" });
                                }
                            });

                        }
                        break;
                    }
                case "Legal Insights":
                    {
                        $event.target.removeAttribute('href');
                        if (localStorageService.get("userProfileData").CompanyTypeCode === 'L') {
                            bootbox.dialog({ message: "User Account: " + localStorageService.get("userProfileData").UserId + "- Not authorized to use Business Objects.", title: "Legal Solution Suite" });
                        }
                        else {
                            $.ajax({
                                url: getBusinessObjectsAPI,
                                dataType: "json",
                                data: {
                                    envId: localStorageService.get("userProfileData").EnvId,
                                    UserID: localStorageService.get("userProfileData").UserId
                                },
                                async: false,
                                cache: false,
                                success: function (result) {
                                    var busObjAct = result.split("|");
                                    if (busObjAct[0] == "ERROR" || busObjAct[0] == "FAILURE")
                                        bootbox.dialog({ message: "Business Object System Error", title: "Legal Solution Suite" });
                                    else
                                        if (busObjAct[0] == "")
                                            bootbox.dialog({ message: "User Account: " + localStorageService.get("userProfileData").UserId + " - Not authorized to use Business Objects.", title: "Legal Solution Suite" });
                                        else {
                                            var NewLoc = commonLssService.getAppSettingKeyValues('PowerBiurl');
                                            var win = window.open(NewLoc, '_blank');
                                            win.focus();
                                        }

                                },
                                error: function (result) {
                                    bootbox.dialog({ message: "Legal Insights System Error", title: "Legal Solution Suite" });
                                }
                            });

                        }
                        break;
                    }
                case "Courts":
                    {
                        $event.target.removeAttribute('href');
                        if (localStorageService.get("userProfileData").CompanyTypeCode === 'L') {
                            Courts = false;
                        }
                        else {
                            $.ajax({
                                url: getBusinessObjectsAPI,
                                dataType: "json",
                                data: {
                                    envId: localStorageService.get("userProfileData").EnvId,
                                    UserID: localStorageService.get("userProfileData").UserId
                                },
                                async: false,
                                cache: false,
                                success: function (result) {
                                    var busObjAct = result.split("|");
                                    if (busObjAct[0] == "ERROR" || busObjAct[0] == "FAILURE")
                                        bootbox.dialog({ message: "Litigation Insights System Error", title: "Legal Solution Suite" });
                                    else
                                        if (busObjAct[0] == "")
                                            bootbox.dialog({ message: "User Account: " + localStorageService.get("userProfileData").UserId + " - Not authorized to use Litigation Insights.", title: "Legal Solution Suite" });
                                        else {
                                            Courts = true;
                                        }

                                },
                                error: function (result) {
                                    bootbox.dialog({ message: "Litigation Insights System Error", title: "Legal Solution Suite" });
                                }
                            });
                        }
                        break;
                    }
                case "Legal Report": {
                    debugger;
                    var UserEmail = localStorageService.get("userProfileData").UserEmail
                    if (SisenseUrl != "") {
                        if (UserEmail != "") {
                            
                                var sisenseUrl = SisenseUrl + "home//?email=" + UserEmail;
                                NavigateSisenseAfterAuthorization(sisenseUrl);
                           }
                        else {
                            bootbox.dialog({ message: "User don't exist!", title: "Assure Legal" });
                        }
                    }
                    else {
                        bootbox.dialog({ message: "Sisense not configured!", title: "Assure Legal" });
                    }
                    break;
                }
                case "Legal Insight Report": {
                    var UserEmail = localStorageService.get("userProfileData").UserEmail;
                    var LegalInsightUrl = "https://alb-legalinightsprod-978958931.us-east-1.elb.amazonaws.com/app/main/home//?email=" + UserEmail;
                    if (LegalInsightUrl != "") {
                        if (UserEmail != "") {

                         
                                NavigateSisenseAfterAuthorization(LegalInsightUrl);
                      
                        }
                        else {
                            bootbox.dialog({ message: "User don't exist!", title: "Assure Legal" });
                        }
                    }
                    else {
                        bootbox.dialog({ message: "Assure Legal Insight not configured!", title: "Assure Legal" });
                    }
                    break;
                }

            }
            if (toInvoicePhaseHome) {
                if (currentlyInvoicePhaseHome) {
                    $event.preventDefault();
                    var currentPageTemplate = $route.current.templateUrl;
                    $templateCache.remove(currentPageTemplate);
                    $route.reload();
                }
                else {
                    document.location.href = invoicePhasesHomeUrl;
                }
            }
            if (Courts) {
                if (currentlyLitigationScanscreen) {
                    $event.preventDefault();
                    var currentPageTemplate = $route.current.templateUrl;
                    $templateCache.remove(currentPageTemplate);
                    $route.reload();
                } else {
                    document.location.href = LitigationScanscreen;
                }
            }
            let menuGroup = $event.target.hash.split('/')[1];
            if (menuGroup == 'Admin' || menuGroup == 'Tools' || menuGroup == 'Common') {
                if (menuGroup == 'Common') {
                    menuGroup = 'Tools';
                }
                $scope.$emit('quickAccesBarUpdateEvent', {
                    link: menuGroup,
                    detail: {
                        name: text,
                        url: $event.target.href,
                        key: menuGroup,
                        id: menuGroup + '-' + text,
                        data: {
                            id: text,
                        }
                    }
                });
            }
        };





        $scope.GetQuickAccessHeaderData = function () {
            $scope.quickAccessHeaderData = localStorageService.get("quickAccessHeaderData");
            if (typeof $scope.quickAccessHeaderData === 'undefined' || $scope.quickAccessHeaderData == null) {
                $scope.quickAccessHeaderData = {
                    links:
                    {
                        Matter: {
                            name: "Matter", url: "", key: "Matter", className: "dropdown",
                            sub: []
                        },
                        Admin: {
                            name: "Administration", url: "", key: "Admin", className: "dropdown",
                            sub: []
                        },
                        Tools: {
                            name: "Tools", url: "", key: "Tools", className: "dropdown",
                            sub: []
                        }
                    }
                };
                localStorageService.add("quickAccessHeaderData", $scope.quickAccessHeaderData);
            }
        };
        $scope.GetQuickAccessHeaderData();

        $scope.$on('quickAccesBarUpdateEvent', function (event, data) {
            //Below code is using ES6 features, which are not supported in IE11 and was causing the page to break when browsing application in IE11
            //let found = $scope.quickAccessHeaderData.links[data.link].sub.some(el => el.id === data.detail.id);
            let found = $scope.quickAccessHeaderData.links[data.link].sub.some(function (obj) {
                return obj.id === data.detail.id
            });
            if (found) {
                $scope.quickAccessHeaderData.links[data.link].sub = $scope.quickAccessHeaderData.links[data.link].sub.filter(function (obj) {
                    return obj.id !== data.detail.id;
                });
            }
            if ($scope.quickAccessHeaderData.links[data.link].sub.length >= 15) {
                $scope.quickAccessHeaderData.links[data.link].sub.pop();
            }
            $scope.quickAccessHeaderData.links[data.link].sub.unshift(data.detail);
            localStorageService.add("quickAccessHeaderData", $scope.quickAccessHeaderData);
        });

        $scope.QuickAccessHeaderDataRemove = function (item, еvent) {
            let link = item.id.split('-')[0];
            $scope.quickAccessHeaderData.links[link].sub = $scope.quickAccessHeaderData.links[link].sub.filter(function (obj) {
                return obj.id !== item.id;
            });
            localStorageService.add("quickAccessHeaderData", $scope.quickAccessHeaderData);
        };

        $scope.openNav = function () {
            document.getElementById("mySidenav").style.width = "300px";
        }

        $scope.closeNav = function () {
            document.getElementById("mySidenav").style.width = "0";
        }
    }]);

})(window.angular);

/*  To be added in d:\yash\tfs projects\lss7.0\csc.lss.mvc\csc.lss.webui\areas\admin\views\lawfirm\lawfirm.cshtml 
<script type="text/javascript">
        templateLoader.loadExtTemplate("/Areas/Admin/Views/Lawfirm/Templates/FirmDetail.tmpl.htm");
        templateLoader.loadExtTemplate("/Areas/Admin/Views/Lawfirm/Templates/OfficeDetail.tmpl.htm");
        templateLoader.loadExtTemplate("/Areas/Admin/Views/Lawfirm/Templates/EmployeeDetail.tmpl.htm");
    </script>*/
