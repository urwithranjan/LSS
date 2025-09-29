lssMvcApp.controllerProvider.register("AppealLineItemsUploadDocumentCtrl", ['$scope', '$http', '$timeout', 'commonLssService', '$sce', function ($scope, $http, $timeout, commonLssService, $sce) {
    updateTokens();

    commonLssService.setTitle("Appeal Line Items");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmAppealLineItems) != 'undefined')
            confirmLeavePage(event, $scope.frmAppealLineItems.$dirty, commonLssService.getTarget())
    });
    //Local storage Variable
    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var params = commonLssService.getPopupParameters();
    $scope.Liseq = params.LiSeq;

    $scope.AppealHomeData = [];
    $scope.AppealHomeData = localStorageService.get("AppealRequestData");
    var matterId = $scope.AppealHomeData[0];
    var matterName = $scope.AppealHomeData[1];
    var claimNumber = $scope.AppealHomeData[2];
    var invoiceID = $scope.AppealHomeData[3];
    $scope.AppealComments = "";
    
    //$scope.Labels = GetScreenLocalizationLabels("AppealLineItems");
    $scope.Labels = commonLssService.getCurrentLabels();

    $(document).ready(function () {
      

        //filse upload section
        $("#files1").kendoUpload({

            async: {
                saveUrl: upLoadDocDocument,
                removeUrl: "remove",
                autoUpload: false,
                withCredentials: false
            },
            multiple: false,
            localization: {
                dropFilesHere: "DropFileHere",
                uploadSelectedFiles: "Upload Document Detail"

            },
            upload: onUpload,
            select: onSelect,
            progress: onProgress,
            success: onSuccess,
            cancel: onCancel,
            error: onError,
            complete: onComplete,

        });

        $("#files1").data("kendoUpload").disable();

        function onError(e) {

            $(".k-upload-files.k-reset").find("li").remove();
            $("span.k-delete").each(function () {
                $(this).closest("button").click();
            });
            var validator = $("#AddAppealDocuments1").kendoValidator().data("kendoValidator");
            if (validator.validate()) {
                //bootbox.dialog({ message: $scope.Labels.AppealDocumentNotUploaded, title: "" });
                showLssNotification('Legal Solutions Suite', $scope.Labels.AppealDocumentNotUploaded, 'success');
            }
        }

        $scope.docNameChange = function () {
            if (($scope.DocumentName || '') != '') {
                $("#files1").data("kendoUpload").enable();
            }
            else {
                $("#files1").data("kendoUpload").disable();
            }
        }

        function onSelect(e) {
            var message = "";
            var isValid = true;
            if ((FileFilter.indexOf(e.files[0].extension)) == -1) {
                message = message + "\u2022" + " " + e.files[0].name + " " + '- Invalid File Extension<br />'
                setTimeout(function () {
                    bootbox.alert({
                        message: message, title: "Warning", className: "Upload"
                    });
                }, 500);

                e.preventDefault();
                isValid = false;

            }
            else if ((e.files[0].size > FileMaxSize) == 1) {
                message = message + "\u2022" + " " + e.files[0].name + " file size exceeds the maximum limit. Maximum file size upload is " + FileMaxSize / (1024 * 1024) + ' MB.<br />'
                setTimeout(function () {
                    bootbox.alert({
                        message: message, title: "Warning", className: "Upload"
                    });
                }, 500);

                e.preventDefault();
                isValid = false;
            }
            if (isValid)
                e.sender.element.closest('.k-upload').find('.k-upload-status.k-upload-status-total').show();
        }

        function onComplete(e) {
            e.sender.element.closest('.k-upload').find('.k-upload-status.k-upload-status-total').hide();
        }
        function onProgress(e) {


        }
        function onCancel(e) {

        }
        function onSuccess(e) {
            $scope.$apply(function () {
                $scope.hideLoading = false;
            });

            //bootbox.dialog({ message: $scope.Labels.AppealDocumentUploaded + e.response, title: "" });
            showLssNotification('Legal Solutions Suite', $scope.Labels.AppealDocumentUploaded + e.response, 'success');

            $(".k-upload-files.k-reset").find("li").remove();
            $("span.k-delete").each(function () {
                $(this).closest("button").click();
            });
            var grid = $("#GridOptions1").data("kendoGrid");
            grid.dataSource.read();
            $("#files1").data("kendoUpload").disable();
        }


        function onUpload(e) {
            var validator = $("#AddAppealDocuments1").kendoValidator().data("kendoValidator");
            if (validator.validate()) {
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
                var Type;
                var iEnvId = localStorageService.get("userProfileData").EnvId;
                var UserId = localStorageService.get("userProfileData").EmployeeId;
                var documentName = $("#documentName1").val();
                var author = $("#author1").val();
                var description = $("#description1").val();
                var authordate = $scope.date;
                var Name = e.files[0].name;
                Name = Name.replace(/[^\w\s\.\-\+\,\'\(\)\$]/gi, '');
                Type = e.files[0].rawFile.type;


                if (Type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
                    Type = 'application/msword';
                }
                //LSS-10786 start
                else (Type === "")
                {
                    Type = 'application/octet-stream';
                }
                //LSS-10786 end

                Size = e.files[0].size;
                var len = e.files[0].extension.length;
                Extension = (e.files[0].extension).substring(1, len);

                e.sender.options.async.saveUrl = "" + uploadAppealDocument + "?" + commonLssService.IsmUrlEncode("envId=" + iEnvId + "&matterId=" + matterId + "&docName=" + documentName.replace("'", "\'").replace(/#/g, "%23") + "&fileName=" + Name.replace("'", "\'").replace("&#39;", "\'").replace(/#/g, "%23") + "&authorName=" + author + "&fileDesc=" + description + "&fileKeywords='' &userId=" + UserId + "&contentType=" + Type + "&contentLength=" + Size + "&docTypeID=1&authorDate=" + authordate + "&fileExt=" + Extension + "&invoiceID=" + invoiceID + "&iLiseq=" + $scope.Liseq + "");
                $("#documentName1").val('');
                $("#author1").val('');
                $("#description1").val('');


            }
        }

        //file upload grid datasource
        var docGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Appeal Document Grid Export', 'GridOptions1'));

        var DocumentDataSource = new kendo.data.DataSource({
            transport: {
                read: {
                    url: getAppealDocuments,
                    dataType: "json"
                },

                parameterMap: function (options, operation) {

                    if (operation === "read") {

                        return {
                            envId: Env,
                            invoiceIds: invoiceID,
                            iLiseq:  $scope.Liseq

                        }

                    }

                }
            },
            batch: true,
            pageSize: docGridOptions.pageable.pageSize,


        });

        //fileupload grid
        $("#GridOptions1").kendoGrid({
            dataSource: DocumentDataSource,
            sortable: docGridOptions.sortable,
            pageable: docGridOptions.pageable,
            dataBound: gridDataBound,
            columnMenu: docGridOptions.columnMenu,
            selectable: docGridOptions.selectable,
            scrollable: docGridOptions.scrollable,
            groupable: docGridOptions.groupable,
            reorderable: docGridOptions.reorderable,
            filterable: docGridOptions.filterable,
            columnMenuInit: docGridOptions.columnMenuInit,
            columns: [
                  { field: "DocmanFileDetailId", title: "DocmanFileDetailId", hidden: true },
                  { field: "Version", title: $scope.Labels.AppealGridVersion },
                  { field: "UploadedDate", title: $scope.Labels.AppealGridDate },
                  { field: "FileName", template: $("#DownloadDocument").html(), title: $scope.Labels.AppealGridFileName },
                  { field: "UploadedName", title: $scope.Labels.AppealGridAuthor },
                  { field: "DocmanName", title: $scope.Labels.AppealGridDocumentName },
                  { template: $("#DeleteDocument").html(), title: " " }
            ]
        });


        //fileupload grid databound function
        function gridDataBound(e) {
            commonLssService.CheckGrid('LSS Appeal Document Grid Export', 'GridOptions');
            var grid = e.sender;
            if (grid.dataSource.total() == 0) {
                var colCount = grid.columns.length;
                $(e.sender.wrapper)
                    .find('tbody')
                    .append('<tr class="kendo-data-row"><td colspan="' + colCount + '" class="no-data">There is no documents attached to this invoice.</td></tr>');
            }
            $("#documentName1").val('');
            $("#description1").val('');
        };

        //function for remove button click
        var kendoGrid = $("#GridOptions1").data("kendoGrid");
        kendoGrid.table.on("click", ".deletedocument", deleteRow);
        kendoGrid.table.on("click", ".downloaddocument", downloaddocument);

        //function for delete document detail
        function deleteRow(e) {
            fileDetailId = parseInt(e.target.id);
            $http({
                method: 'GET',
                cache: false,
                url: deleteAppealDocument,
                params: {
                    envId: Env,
                    fileDetailId: fileDetailId
                }

            }).success(function (data) {

                setTimeout(function () {
                    var grid = $("#GridOptions1").data("kendoGrid").dataSource
                    grid.read();
                }, 1000);
                //bootbox.dialog({ message: $scope.Labels.AppealDocumentDeleted, title: "" });
                showLssNotification('Legal Solutions Suite', $scope.Labels.AppealDocumentDeleted, 'success');

            }).error(function (data) {

            });
        }


        //function to download document detail
        function downloaddocument(e) {
            fileDetailId = parseInt(e.target.id);
            Env = Env;
            var dFileName = e.currentTarget.innerText;

            $http({
                method: 'GET',
                cache: false,
                url: "" + appealdownloaddocument + "?envId=" + Env + "&docmanFileId=" + fileDetailId + "",
                responseType: 'arraybuffer',
                headers: {
                    'Content-Type': 'application/json; charset=utf-8'
                }

            }).success(function (data, status, headers) {

                var octetStreamMime = 'application/octet-stream';
                var success = false;

                // Get the headers
                headers = headers();
                var info = headers['content-type'].split("|");
                var str = info[0].replace(/~/gi, ' ');
                var filename = info[0].replace("CreplaceC", dFileName) || 'download.bin';
                var contentType = info[1] || octetStreamMime;

                try {

                    console.log(filename);
                    // Try using msSaveBlob if supported
                    console.log("Trying saveBlob method ...");
                    var blob = new Blob([data], { type: contentType });
                    if (navigator.msSaveBlob)
                        navigator.msSaveBlob(blob, filename);
                    else {
                        // Try using other saveBlob implementations, if available
                        var saveBlob = navigator.webkitSaveBlob || navigator.mozSaveBlob || navigator.saveBlob;
                        if (saveBlob === undefined) throw "Not supported";
                        saveBlob(blob, filename);
                    }
                    console.log("saveBlob succeeded");
                    success = true;
                } catch (ex) {
                    console.log("saveBlob method failed with the following exception:");
                    console.log(ex);
                }

                if (!success) {
                    // Get the blob url creator
                    var urlCreator = window.URL || window.webkitURL || window.mozURL || window.msURL;
                    if (urlCreator) {
                        // Try to use a download link
                        var link = document.createElement('a');
                        if ('download' in link) {
                            // Try to simulate a click
                            try {
                                // Prepare a blob URL
                                console.log("Trying download link method with simulated click ...");
                                var blob = new Blob([data], { type: contentType });
                                var url = urlCreator.createObjectURL(blob);
                                link.setAttribute('href', url);

                                // Set the download attribute (Supported in Chrome 14+ / Firefox 20+)
                                link.setAttribute("download", filename);

                                // Simulate clicking the download link
                                var event = document.createEvent('MouseEvents');
                                event.initMouseEvent('click', true, true, window, 1, 0, 0, 0, 0, false, false, false, false, 0, null);
                                link.dispatchEvent(event);
                                console.log("Download link method with simulated click succeeded");
                                success = true;

                            } catch (ex) {
                                console.log("Download link method with simulated click failed with the following exception:");
                                console.log(ex);
                            }
                        }

                        if (!success) {
                            // Fallback to window.location method
                            try {
                                // Prepare a blob URL
                                // Use application/octet-stream when using window.location to force download
                                console.log("Trying download link method with window.location ...");
                                var blob = new Blob([data], { type: octetStreamMime });
                                var url = urlCreator.createObjectURL(blob);
                                window.location = url;
                                console.log("Download link method with window.location succeeded");
                                success = true;
                            } catch (ex) {
                                console.log("Download link method with window.location failed with the following exception:");
                                console.log(ex);
                            }
                        }

                    }
                }

                if (!success) {

                    // Fallback to window.open method
                    console.log("No methods worked for saving the arraybuffer, using last resort window.open");
                    window.open(httpPath, '_blank', '');
                }
                /******************/


            }).error(function (data, status) {

                console.log("Request failed with status: " + status);

            });
        }

       

    });

}]);