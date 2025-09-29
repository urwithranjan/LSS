
var lssMvcApp = angular.module('lssMvc');

lssMvcApp.controllerProvider.register('homeController', ['$scope', '$sce', 'commonLssService', 'lssAPIFactory', '$filter', function ($scope, $sce, commonLssService, lssAPIFactory, $filter) {
    updateTokens();
    commonLssService.setTitle("");

    $scope.currentUserGroupCode = localStorageService.get("userProfileData").UserGroupCode;
    $scope.headerDataa = localStorageService.get("HeaderData");
    var systemParentCoOptions = commonLssService.getSystemParentCompanyOptions();
    $scope.EnableLegalFeatures = systemParentCoOptions[0].EnableLegalFeatures;
    $scope.SisenseVisible = false;
    NavigateSisenseAfterAuthorization();
  
    $.ajax({
        url: commonQuickLinksAPI,

        data: {
            user: localStorageService.get("userProfileData").UserId
        },
        async: false,
        success: function (result) {
            var headerData = localStorageService.get("HeaderData");
            var appLinks = [];

            if (headerData) {
                $.each(result, function (i, item) {
                    $.each(headerData.links, function (j, link) {
                        var subLinks = $.grep(link.sub, function (e) {
                            return ((e.key == item.PageKey) || ((item.PageKey == 'IREQ') && (e.key == 'IRE')));
                        });

                        if (subLinks && (subLinks.length > 0) && (item.PageKey != 'CIPH')) {

                            appLinks.push({
                                Title: item.Title, Key: item.PageKey, ImageClass: subLinks[0].imageClass, URL: subLinks[0].url
                            });
                        }
                    });
                });

               
            }
            $scope.appLinks = appLinks;
        }
    });
    $.ajax({
        url: commonBannerAPI,
        data: {
            iEnvID: localStorageService.get("userProfileData").EnvId
        },
        async: false,
        success: function (result) {

            $.ajax({
                url: bannerRoleConfig,
                async: false,
                success: function (bannerRoleData) {
                    //bannerRoleConfig
                    var roleConfigData;
                    if (localStorageService.get("userProfileData").UserGroupCode == "ADMINISTRATOR") {
                        roleConfigData = bannerRoleData[0].BannerInfo;
                    }
                    else { roleConfigData = bannerRoleData[1].BannerInfo; }
                    var homeBannersData = [];

                    for (var i = 0; i < result.length; i++) {

                        for (var j = 0; j < roleConfigData.length; j++) {
                            if (result[i].BannerID.trim() == roleConfigData[j].ID)
                                homeBannersData.push(result[i]);
                        }
                    }

                    // $scope.homeBanners = result;
                    $scope.homeBanners = homeBannersData;

                }
            });
        }
    });
    $scope.businessObjectFlag = false;
    $scope.ldaFlag = false;
    $scope.ldaData = {};
    $scope.linsFlag = false;
    $scope.linsData = {};
    $scope.alirFlag = false;
    $scope.alirData = {};
    $scope.siseFlag = false;
    $scope.siseData = {};
    $scope.getHeaderValues = function () {
        
        let homeData = [];
        homeData = $scope.headerDataa.links.Tools.sub;
        debugger;
        for (var i = 0; i < homeData.length; i++) {
            if (homeData[i].key == 'TOO') {
                $scope.businessObjectFlag = true;
            }
            else if (homeData[i].key == 'LDA') {
                $scope.ldaFlag = true;
                $scope.ldaData = homeData[i];
            }
            else if (homeData[i].key == 'LINS') {
                $scope.linsFlag = true;
                $scope.linsData = homeData[i];
            }
            else if (homeData[i].key == 'ALIR') {
                $scope.alirFlag = true;
                $scope.alirData = homeData[i];
            }
            else if (homeData[i].key == 'SISE') {
                $scope.siseFlag = true;
                $scope.siseData = homeData[i];
            }
        }  
    }

    $scope.getHeaderValues();

    function processBusinessObjects(event) {
        
            event.target.removeAttribute('href');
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
            
        
    }
    $scope.openTab = function (key, $event) {
        switch (key) {
            case "Business Objects":
                {
                        processBusinessObjects($event);
                    
                    break;
                }
            case "SISE":
                {
                    debugger;
                    var UserEmail = localStorageService.get("userProfileData").UserEmail
                    if (SisenseUrl != "") {
                        if (UserEmail != "") {
                            if ($scope.SisenseVisible) {
                                var sisenseUrl = SisenseUrl + "home//?email=" + UserEmail;
                                var win = window.open(sisenseUrl, "_blank");
                                win.focus();
                            } else {
                                bootbox.dialog({ message: "User Account: " + localStorageService.get("userProfileData").UserEmail + "- Not authorized.", title: "Legal Solution Suite" });
                            }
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
            case "ALIR": {


                var UserEmail = localStorageService.get("userProfileData").UserEmail;
                var LegalInsightUrl = "https://alb-legalinightsprod-978958931.us-east-1.elb.amazonaws.com/app/main/home//?email=" + UserEmail;
                if (LegalInsightUrl != "") {
                    if (UserEmail != "") {

                        if ($scope.SisenseVisible) {
                            var win = window.open(LegalInsightUrl, "_blank");
                            win.focus();
                        }
                        else {
                            bootbox.dialog({ message: "User Account: " + localStorageService.get("userProfileData").UserEmail + "- Not authorized.", title: "Legal Solution Suite" });
                        }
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
            //case "ALI":
            //    {
            //        let aliData = [];
            //        let aliUrl;
            //            aliData= JSON.parse(sessionStorage.getItem("routingPermissions"));
            //        for (var i = 0; i < aliData.length; i++) {
            //            if (aliData[i].Key == 'ALI') {
            //                aliUrl = aliData[i].URI;
            //                var win = window.open(aliUrl, '_blank');
            //                win.focus();
            //                break;
            //            }
            //        }
            //        break;
            //    }
            case "LINS":
                {
                    window.open(commonLssService.getAppSettingKeyValues('PowerBiurl'), '_blank').focus();
                    //let aliData = [];
                    //let aliUrl;
                    //aliData= JSON.parse(sessionStorage.getItem("routingPermissions"));
                    //for (var i = 0; i < aliData.length; i++) {
                    //    if (aliData[i].Key == 'ALI') {
                    //        aliUrl = aliData[i].URI;
                    //        var win = window.open(aliUrl, '_blank');
                    //        win.focus();
                    //        break;
                    //    }
                    //}
                    break;
                }
        }
    }

    $scope.openLink = function (key, linkurl) {
        switch (key) {
            case "ANA":
            case "RVW":
            case "RES":
            case "FIN":
            case "IRE":
                {
                    localStorageService.add("invPhaseCode", key);
                    break;
                }
            case "IREQ":
                {
                    localStorageService.add("invPhaseCode", "IRE");
                    break;
                }
        }

        redirectToUrl(linkurl, 0);
    };

    $scope.toTrustedHTML = function (html) {
        return $sce.trustAsHtml(html);
    }

    //Common data for all screens
    var _data = $.ajax({
        url: commonAPI,
        data: {
            iEnvId: localStorageService.get("userProfileData").EnvId
        },
        async: false,
    }).responseText;
    localStorageService.add("commondata", _data);

    //var _fileextension = $.ajax({
    //    url: getFileExtensionAPI,
    //    data: {
    //        iEnvId: localStorageService.get("userProfileData").EnvId
    //    },
    //    async: false,        
    //}).responseText;

    //if (JSON.parse(_fileextension).length > 0)
    //    FileFilter = _fileextension;
    $scope.ParentCompanyName = '';
    $.ajax({
        url: getParentCompanyOptions,
        data: {
            envId: localStorageService.get("userProfileData").EnvId,
        },
        dataType: "json",
        async: false,
        success: function (result) {
            $scope.ParentCompanyName = result[0].PARENT_COMPANY_NAME;
        },
        error: function (result) {
        }
    });
    angular.element(document).ready(function () {
        $('.carousel-control.left').click(function (e) {
            e.preventDefault();
            $('#myCarousel').carousel('prev');
        });

        $('.carousel-control.right').click(function (e) {
            e.preventDefault();
            $('#myCarousel').carousel('next');
        });

        DocPopup();
    });

    $scope.Once = true;

    $scope.Pop = function () {

        var myWindow = $("#window1");

        myWindow.kendoWindow({
            width: "100%",
            height: "100%",
            title: "",
            actions: [],
            content: "Views/Home/DiversityPopUp.html",
            modal: true
        });

        myWindow.data("kendoWindow").open().center();
    }

    function Diversity() {

        $.ajax({
            url: getlfuserdataforloginAPI,
            data: {
                sEnvID: localStorageService.get("userProfileData").EnvId,
                sUserId: localStorageService.get("userProfileData").UserId
            },
            async: false,
            success: function (result) {
                if ($scope.Once === true) {
                    if (result.length !== 0) {
                        var diversityInd = result[0].parentcompany.toLowerCase();
                        if (diversityInd === "y" && result[0].company_type_cd === "L") {

                            if ((result[0].firmdiversityupdated == 0 && $scope.ParentCompanyName.toUpperCase().indexOf("INTACT") < 0) || (result[0].userdiversityupdated == 0 && $scope.ParentCompanyName.toUpperCase().indexOf("INTACT") < 0)) {
                                localStorageService.add("firmdiversityupdated", result[0].firmdiversityupdated);
                                localStorageService.add("userdiversityupdated", result[0].userdiversityupdated);

                                var _url = returnAppUrl(true) + "/Views/Home/DiversityPopUp.html?POPUP=true";
                                commonLssService.showInModalWindow($("#win1"), $scope.win1, "", _url, "99%",
                                    "95%", null, null);

                                $("#win1").data("kendoWindow").bind("close", function (e) {
                                    if (e.userTriggered)
                                        e.preventDefault();
                                });
                            }
                        }
                    }
                }
                $scope.Once = false;
            }
        });

    }


    function DocPopup() {

        if ($scope.winDocPopup == undefined) {
            setTimeout(function () { DocPopup(); }, 1000);

        }
        else {
            if (localStorageService.get("RedirectRMADocID")) {
                var _url = returnAppUrl(true) + "/Views/Home/DocumentPopup.html?POPUP=true";
                commonLssService.showInModalWindow($("#winDocPopup"), $scope.winDocPopup, "Document Popup", _url, "50%",
                   "15%", null, null);
            }
        }


    }

    function NavigateSisenseAfterAuthorization() {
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
                    $scope.SisenseVisible = true;
                } else {
                    $scope.SisenseVisible = false;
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

    //$scope.Diversity();
    window.onload = function () {
        Diversity();
    };


}]);

