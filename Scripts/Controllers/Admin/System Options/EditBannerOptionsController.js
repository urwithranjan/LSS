lssMvcApp.controllerProvider.register("EditBannerOptsCtrl", ['$scope', 'commonLssService', '$http', '$state', '$filter', function ($scope, commonLssService, $http, $state, $filter) {
    updateTokens();
    $scope.Labels = commonLssService.getCurrentLabels();
    commonLssService.setTitle("Banner Options");
    var preventAction = false;
    var BannerId = commonLssService.getLetterFormatState().LetterTypeLobId;
    var Env = commonLssService.getLetterFormatState()._envid;
    $scope.Banner = commonLssService.getLetterFormatState().RowData;
    $scope.BannerId = $scope.Banner.BANNER_ID;
    $scope.Document = false;
    $scope.files = [];
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.Banner.SHOWCAPTIONBTN = $scope.Banner.SHOWCAPTIONBTN == 'Y' ? true : false;
    $scope.ReturnToHome = function () {
        commonLssService.LetterPanelId = 'BannerOptions';
        commonLssService.SysName = "Banner Options";
        $scope.$apply();
    }
    var formData = new FormData();
    $scope.files;

    var validator = $("#EditBannerOptionsForm").kendoValidator({

        rules: {
            title: function (input) {
                var isValid = true;
                if (input.is("[name=txtTITLE]") && (input.val().length > 100)) {
                    isValid = false;
                }
                return isValid;
            },
            caption: function (input) {
                var isValid = true;
                if (input.is("[name=txtCAPTION]") && (input.val().length > 250)) {
                    isValid = false;
                }
                return isValid;
            },
            LinkURL: function (input) {
                var isValid = true;
                if (input.is("[name=txtLINKURL]") && (input.val().length > 250)) {
                    isValid = false;
                }
                return isValid;
            },
            captionReq: function (input) {
                var isValid = true;
                var bannerState = $scope.Banner.SHOWCAPTIONBTN ? 'Y' : 'N';
                if (input.is("[name=txtCAPTION]") && bannerState == 'Y' && input.val().length == 0) {
                    isValid = false;
                }
                return isValid;
            },
            LinkURLReq: function (input) {
                var isValid = true;
                var bannerState = $scope.Banner.SHOWCAPTIONBTN ? 'Y' : 'N';
                if (input.is("[name=txtLINKURL]") && bannerState == 'Y' && input.val().length == 0) {
                    isValid = false;
                }
                return isValid;
            }
        },
        messages: {
            title: $scope.Labels.EBOPT_LenValMsgGrt,
            caption: $scope.Labels.EBOPT_LenValMsg,
            LinkURL: $scope.Labels.EBOPT_LenValMsg,
            captionReq: $scope.Labels.EBOPT_CapReqMsg,
            LinkURLReq: $scope.Labels.EBOPT_LinkURLReqMsg
        }
    }).data("kendoValidator");

    $scope.UpdateTextOnly = function () {
        formData = new FormData();
        $http.post(UpdateBannerOptionsAPI, formData,
                {
                    withCredentials: false,
                    headers: {
                        'Content-Type': undefined
                    },
                    transformRequest: angular.identity,
                    params: {
                        iEnvID: Env,
                        bannerID: $scope.BannerId,
                        title: $scope.Banner.TITLE,
                        caption: $scope.Banner.CAPTION,
                        lnkUrl: $scope.Banner.LINKURL,
                        showCaptionBtn: $scope.Banner.SHOWCAPTIONBTN ? 'Y' : 'N',
                        val: 0
                    }
                }).success(function (result) {

                    $scope.Document = false;
                    showLssNotification('', $scope.Labels.EBOPT_BannerUptMsg, 'success');
                    $scope.ReturnToHome();

                    $scope.hideLoading = false;
                    if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }

                }).error(function (result) {
                    $scope.hideLoading = false;
                    if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }
                });
    }

    //Start: Document Management Code

    $scope.AddDocument = function () {
        if (!$scope.Document) {
            $scope.Document = true;
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }
            $("#files").kendoUpload({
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
                },
                remove: onRemove,
                upload: onUpload,
                select: onSelect,
                progress: onProgress,
                success: onSuccess,
                cancel: onCancel,
                error: onError,
                complete: onComplete
            });
        }
    }

    $scope.AddDocument();

    function onRemove(e) {
        var i = 0;
        for (i = 0; i < e.files.length; i++) {
            $scope.files.splice($scope.files.indexOf(e.files[i]), 1)
        }
    }

    function onError(e) {

    }

    function onSelect(e) {
        $scope.filesizeinbytes = [];
        $scope.filesizeinbytes.push(e.files);
        return CheckFileExtension(e);
    }

    function onComplete(e) {

        e.sender.element.closest('.k-upload').find('.k-upload-status.k-upload-status-total').hide();
        $scope.files = null;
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

    $scope.setFiles = function (element) {
        $scope.$apply(function (scope) {
            $scope.files1 = []
            for (var i = 0; i < element.files.length; i++) {
                if (BannerFileFilter.indexOf("." + element.files[i].name.split(".")[element.files[i].name.split(".").length - 1]) != -1) {
                    $scope.files1.push(element.files[i]);
                    formData.append("file", $scope.files1[i]);
                }
                else {
                    $scope.files1 = [];
                    break;
                }
            }

        });
    };

    function CheckFileExtension(e) {
        var isValid = true;
        var files = e.files;
        if (files !== null) {
            var extension = files[0].extension;
        }
        isFileSelected = true;

        $scope.FileIcon = addExtensionClass(extension);
        var message = "";
        for (var i = 0; i < e.files.length; i++) {
            if (BannerFileFilter.indexOf(e.files[i].extension) == -1) {
                message = message + "\u2022" + " " + e.files[i].name + " " + '- Invalid File<br />'
                e.preventDefault();
                isValid = false;
            }
        }

        if (message == "") {
            setFilesPro(e);
        }

        if (e.files.length >= 1) {
            //$scope.IsSaveDocMgmtEnable = false;
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }
        }
        if (message != "") {
            //setTimeout(function () {
            bootbox.alert({
                message: message, title: "Warning", className: "Upload"
            });
            //}, 500);
        }

        return isValid;
    }

    function setFilesPro(e) {
        for (var i = 0; i < e.files.length; i++) {
            if ((e.files[i].size / 1024) / 1024 > 1) {
                e.files[i].size = ((e.files[i].size / 1024) / 1024).toFixed(2) + " MB";
            }
            else if (e.files[i].size > 1000) {
                e.files[i].size = (e.files[i].size * 0.001).toFixed(2) + " KB"
            }
            else
                e.files[i].size = e.files[i].size + " bytes";
            e.files[i].size = e.files[i].size + ", ";
            $scope.files.push(e.files[i]);
        }
        if ($scope.files.length >= 1) {
            $scope.files[$scope.files.length - 1].size = $scope.files[$scope.files.length - 1].size.slice(0, -2);
        }
    };

    function addExtensionClass(extension) {
        switch (extension.toLowerCase()) {
            case '.jpg':
            case '.img':
            case '.png':
            case '.gif':
                return "img-file";
            case '.doc':
            case '.docx':
                return "doc-file";
            case '.ppt':
            case '.pptx':
                return "ppt-file";
            case '.xls':
            case '.xlsx':
                return "xls-file";
            case '.pdf':
                return "pdf-file";
            case '.zip':
            case '.rar':
                return "zip-file";
            default:
                return "default-file";
        }
    }

    $scope.Update = function () {
        if (validator.validate()) {
            if ($scope.files == "Files") {
                $scope.files = null;
            }

            var lenVal = $scope.files.length;
            var successflag = false;
            var msg = ""
            var i = 0;
            //var stringData = GetPath($scope.addTempItem);

            var k = 0;
            var fileName = "";
            var fileBytes = 0;
            var count = 0;
            //var foldNumber = $scope.ParentId;
            //if (foldNumber == "") foldNumber = 0;
            var fileContentType = "";
            var fileContentLength = 0;
            var fileExtension = "";
            if ($scope.files != null && $scope.files.length > 0) {
                $scope.hideLoading = true;
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
                for (k = 0; k < $scope.files.length; k++) {
                    fileName = $scope.files[k].name;
                    fileBytes = $scope.files[k].size;
                    fileContentType = $scope.files[k].rawFile.type;
                    fileContentLength = $scope.files[k].rawFile.size;
                    var len = $scope.files[k].extension.length;
                    fileExtension = ($scope.files[k].extension).substring(1, len);
                    $http.post(UpdateBannerOptionsAPI, formData,
                    {
                        withCredentials: false,
                        headers: {
                            'Content-Type': undefined
                        },
                        transformRequest: angular.identity,
                        params: {
                            iEnvID: Env,
                            bannerID: $scope.BannerId,
                            title: $scope.Banner.TITLE,
                            caption: $scope.Banner.CAPTION,
                            lnkUrl: $scope.Banner.LINKURL,
                            showCaptionBtn: $scope.Banner.SHOWCAPTIONBTN ? 'Y' : 'N', val: k
                        }
                    }).success(function (result) {
                        $scope.Document = false;
                        showLssNotification('', $scope.Labels.EBOPT_BannerUptMsg, 'success');
                        $scope.ReturnToHome();

                        $scope.hideLoading = false;
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }

                    }).error(function (result) {
                        $scope.hideLoading = false;
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }
                    });
                }
            }
            else
                $scope.UpdateTextOnly();
        }
        $scope.files = [];
    }

}]);
