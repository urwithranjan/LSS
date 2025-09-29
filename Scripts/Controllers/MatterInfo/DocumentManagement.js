angular.module("lssMvcApp", [])
lssMvcApp.controllerProvider.register("DocumentManagementCtrl", ['$scope', '$http', '$timeout', 'commonLssService', function ($scope, $http, $timeout, commonLssService) {
    updateTokens();
    commonLssService.setTitle("Document Management");

    lssMvcApp.config(function ($httpProvider) {
        delete $httpProvider.defaults.headers.common['X-Requested-With'];
    });

    //Global Variable
    var Env = localStorageService.get("userProfileData").EnvId;
    var UserId = localStorageService.get("userProfileData").EmployeeId;
    var MatterId = localStorageService.get("_matterId");
    $scope.ViewFromInvoice = false;
    if (localStorageService.get("_ViewFromInvoice") == "true")
        $scope.ViewFromInvoice = true;

    var val = -2;
    var Type = '';
    var Size = 0;
    var Name = '';
    var Extension = '';
    var DocmanName = '';
    var DocumentName = '';
    var SystemGenerated = 0;
    var FileId = 0;
    var Version = 0;
    var FileDocID = 0;
    var DocType = 0;
    var searchKeywords = '';
    var searchDescription = '';
    var searchAuthor = '';
    var searchDocumentName = '';
    var DocumentSearch = '';
    var SortOrderField = '';
    var SortOrderVal = '';
    var flag = 1;
    var LevelId;
    var fileCount = 0;
    var upLoad = 0;
    var upLoadError = 0;
    var filecount = 0;
    var count = 0;
    var message = "";
    var selectedFiles = [];
    var downloadInfo = [];

    $scope.hideLoading = false;
    $scope.Document = false;
    $scope.DocumentList = false;
    $scope.DocumentDetail = false;
    $scope.DocumentName = "";
    $scope.DocumentNameID = "";
    $scope.UploadedBy = "";
    $scope.UploadedDate = "";
    $scope.AuthoredBy = "";
    $scope.AuthoredDate = "";
    $scope.Keywords = "";
    $scope.Description = "";
    $scope.SearchButton = true;
    $scope.DocumentListdetails = true;
    $scope.ShowEmailNotificationDetailsBtn = false;
    $scope.DisableEmailNotificationDetailsBtn = false;
    $scope.IsStaffingDocument = false;
    $scope.IsBudgetDocument = false;
    $scope.ValidList = {};
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.ShowCopyDocToClonedMatter = false;
    $scope.DisableCopyDocToClonedMatter = true;
    $scope.EnableFirmNotifyInDocumentManagement = false;
    $("#btnCopyDocToClonedMatter").css('opacity', '.5');
    localStorageService.remove("filesCopy");

    if ($scope.ViewFromInvoice == true) {
        if ($(".vwpanel-header") !== undefined && $(".vwpanel-header") !== null) {
            if ($(".vwpanel-header").find(".InvDocMTitle") !== undefined && $(".vwpanel-header").find(".InvDocMTitle") !== null
                && $(".vwpanel-header").find(".InvDocMTitle").length === 0) {
                $(".vwpanel-header").append("<div class='InvDocMTitle'><span>" + $scope.Labels.DocumentHeader + "</span></div>");
            }
        }

        $(".vwpanel-close").click(function () {
            if ($(".vwpanel-header") !== undefined && $(".vwpanel-header") !== null) {
                if ($(".vwpanel-header").find(".InvDocMTitle") !== undefined && $(".vwpanel-header").find(".InvDocMTitle") !== null) {
                    $(".vwpanel-header").find(".InvDocMTitle").remove();
                }
            }

            $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
        });
    }

    $.ajax({
        url: getsystemparentcoAPI,
        dataType: "json",
        data: {
            envId: Env
        },
        success: function (result) {
            if (typeof result !== 'undefined' && result.length > 0) {
                if (typeof result[0].ShowEmailHeaderInfoInd !== 'undefined' && result[0].ShowEmailHeaderInfoInd == 'Y') {
                    $scope.ShowEmailNotificationDetailsBtn = true;
                }

                if (typeof result[0].CopyDocToClonedMatter !== 'undefined' && result[0].CopyDocToClonedMatter == 'Y' && localStorageService.get("userProfileData").CompanyTypeCode === "D") {
                    $scope.ShowCopyDocToClonedMatter = true;
                }
                if (typeof result[0].EnableFirmNotificationInDocumentManagement !== 'undefined' && result[0].EnableFirmNotificationInDocumentManagement == 'Y' && localStorageService.get("userProfileData").CompanyTypeCode === "D") {
                    $scope.EnableFirmNotifyInDocumentManagement = true;
                }
            }
        },
        error: function (result) {
            alert(result);
        }
    });

    $.ajax({
        url: GetClonedMattersList,
        dataType: "json",
        data: {
            envId: Env,
            matterId: MatterId
        },
        async: false,
        cache: false,
        success: function (result) {
            debugger;
            if (result.Table.length > 0) {
                $scope.DisableCopyDocToClonedMatter = false;
                $("#btnCopyDocToClonedMatter").css('opacity', '1');
            }
        },
        error: function (result) {
        }
    });


    $scope.dataItems = [
        {
            field: "DOCMAN_NAME",
            title: "Document Name",
        }, {
            field: "FILE_NAME",
            title: "File Name",
        }, {
            field: "UploadedName",
            title: "Uploaded By",
        }, {
            field: "Uploaded_DTM",
            title: "Uploaded Date",
        },
    ];

    //Add Folder
    $scope.Add = function () {

        if (SystemGenerated !== 1 && val !== -2) {
            $scope.Document = true;

        }

        if (SystemGenerated === 1) {
            $scope.Document = false;
            showLssNotification("", $scope.Labels.AddSystemDocumentAlert, 'warning');
        }

        if (val === -2) {
            $scope.Document = false;
            showLssNotification("", $scope.Labels.AddDocumentAlert, 'warning');
        }
    }

    //Search Document
    $scope.Search = function () {
        if (val === -2) {
            $scope.DocumentList = true;
            $scope.SearchButton = true;
            $scope.DocumentListdetails = false;
        }
        else {
            $scope.DocumentList = true;
            $scope.SearchButton = true;
            $scope.DocumentListdetails = true;
            $scope.Keyw = '';
            $scope.Desc = '';
            $scope.AuthBy = '';
            $scope.documntName = '';
            $("#ddlDocumentFields").kendoComboBox({
                dataSource: { data: $scope.dataItems, sort: { field: 'title', dir: 'asc' } },
                dataTextField: "title",
                dataValueField: "field",
                loadOnDemandSettings: {
                    enabled: true
                }, autoBind: false,
                virtualization: true,
                change: function () {
                }
            });
            $scope.$apply(function () {
            });
        }
    }

    $scope.SearchRecords = function () {
        var ddlDocField = $('#ddlDocumentFields').data("kendoComboBox");
        SortOrderField = ddlDocField.value();
        var selSortOrder = $("input[type='radio'][name='rbtSortOrder']:checked");
        if (selSortOrder.length > 0) {
            SortOrderVal = selSortOrder.val();
        }
        flag = (DocumentName === "System Generated" && LevelId === 1 && SystemGenerated === 1) ? 1 : 0;
        DocumentSearch = 'System Generated';
        searchKeywords = $scope.Keyw === undefined ? '' : $scope.Keyw;
        searchDescription = $scope.Desc === undefined ? '' : $scope.Desc;
        searchAuthor = $scope.AuthBy === undefined ? '' : $scope.AuthBy;
        searchDocumentName = $scope.documntName === undefined ? '' : $scope.documntName;
        var listView = $("#listView").data("kendoListView").dataSource;
        listView.read();
        var pager = $("#pager").data("kendoPager").dataSource;
        pager.read();

        //$timeout(function () {
        //    DocumentSearch = '';
        //    searchKeywords = '';
        //    searchDescription = '';
        //    searchAuthor = '';
        //    searchDocumentName = '';
        //    SortOrderField = '';
        //    SortOrderVal = '';
        //}, 1000);
    }

    //Download Document
    $scope.Download = function (file) {
        downloadInfo.forEach(function (item, index) {
            FileDocID = item.FileDocID;
            FileId = item.FileId;
            Version = item.Version;

            if (FileId === 0) {
                showLssNotification("", $scope.Labels.OpenDocument, 'warning');
            }
            else {
                $scope.hideLoading = true;
                $http({
                    method: 'GET',
                    cache: false,
                    url: "" + DownloadDocument + "?envId=" + Env + "&fileId=" + FileDocID + "&versionNo=" + Version + "&docmanFileId=" + FileId + "",
                    responseType: 'arraybuffer',
                    headers: {
                        'Content-Type': 'application/json; charset=utf-8'
                    }
                }).success(function (data, status, headers) {
                    $scope.hideLoading = false;
                    var octetStreamMime = 'application/octet-stream';
                    var success = false;
                    // Get the headers
                    headers = headers();
                    var info = headers['content-type'].split("|");
                    var strFileName = headers.filename;
                    var str = info[0].replace(/~/gi, ' ').replace(/!/gi, ')').replace(/%/gi, ',').replace(/#/gi, '@');
                    var filename = strFileName || 'download.bin';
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
                    $scope.hideLoading = false;
                    console.log("Request failed with status: " + status);
                });
            }
        });

        var listView = $("#listView").data("kendoListView").dataSource;
        listView.read();

        var pager = $("#pager").data("kendoPager").dataSource;
        pager.read();

        selectedFiles = [];
        downloadInfo = [];
    }

    function isValidDate(date) {
        var valid = true;

        if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(date)) {
            date = date.split(/[/]/g);
            var month = parseInt(date[0]);
            var day = parseInt(date[1]);
            var year = parseInt(date[2]);

            if ((month < 1) || (month > 12)) valid = false;
            else if ((day < 1) || (day > 31)) valid = false;
            else if (((month === 4) || (month === 6) || (month === 9) || (month === 11)) && (day > 30)) valid = false;
            else if ((month === 2) && (((year % 400) === 0) || ((year % 4) === 0)) && ((year % 100) !== 0) && (day > 29)) valid = false;
            else if ((month === 2) && ((year % 100) === 0) && (day > 29)) valid = false;
            else if ((month === 2) && (day > 28) && ((year % 4) !== 0)) valid = false;
        }
        else {
            valid = false;
        }

        return valid;
    }

    function SaveData(description, keywords, authoreddata, date, docname) {
        $.ajax({
            url: saveDocumentDetail,
            data: {
                envId: Env,
                fileId: FileDocID,
                versionNo: Version,
                authorName: authoreddata,
                description: description,
                keyword: keywords,
                docTypeID: DocType,
                authoredDT: date,
                docname: docname
            },
            dataType: "json",
            success: function (result) {
                $scope.$apply(function () {
                    $scope.hideLoading = false;
                    $scope.DocumentDetail = false;
                    selectedFiles = [];
                });
                var errMessage = "";
                if (result.ErrMessages != undefined && result.ErrMessages.length > 0) {
                    errMessage = "<br/> Document / Document Diary could not be transferred."
                    for (var i = 0; i < result.ErrMessages.length; i++) {
                        errMessage = errMessage + "<br/>" + result.ErrMessages[i].ErrorDescription;
                    }
                }

                if (result.BusinessErrors[0].DESCRIPTION === "Document information updated.") {
                    showLssNotification("", $scope.Labels.UpdateDocument + errMessage, 'warning');
                    var listView = $("#listView").data("kendoListView").dataSource;
                    listView.read();
                    var pager = $("#pager").data("kendoPager").dataSource;
                    pager.read();
                }
            },
            error: function (result) {
                $scope.$apply(function () {
                    $scope.hideLoading = false;
                });
                showLssNotification("", $scope.Labels.UpdateDocumentError, 'warning');
            }
        });
    }

    //Save Records
    $scope.SaveRecords = function () {
        $scope.hideLoading = true;
        var description = $scope.Description === undefined ? '' : $scope.Description;
        var keywords = $scope.Keywords === undefined ? '' : $scope.Keywords;
        var authoreddata = $scope.AuthoredBy === undefined ? '' : $scope.AuthoredBy;
        var date = $scope.AuthoredDate;
        var docname = $scope.DocumentName;
        var message = "You have not fully completed the form.Please check your entries and resubmit." + '<br />' + '<br />' + '<br />';

        if (docname == '') {
            message = message + "" + "\u2022 Document name is blank." + '<br />'
        }

        if (keywords == '') {
            message = message + "" + "\u2022 Keywords are blank." + '<br />'
        }

        if (description == '') {
            message = message + "" + "\u2022 Description is blank" + '<br />'
        }

        if (authoreddata == '') {
            message = message + "" + "\u2022 Author Name is Blank"
        }

        if ((keywords == '' || description == '' || authoreddata == '' || docname == '') && isValidDate(date.split(' ')[0])) {
            bootbox.dialog({
                message: message,
                title: "An Error has Occurred",
                className: "Upload",
                buttons: {
                    Yes: {
                        label: "OK",
                        callback: function () {
                            $scope.hideLoading = false;
                            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                $scope.$apply();
                            }
                        }
                    }
                }
            });
        }
        else if (keywords !== '' && description !== '' && authoreddata !== '' && isValidDate(date.split(' ')[0])) {
            SaveData(description, keywords, authoreddata, date, docname)
        }
        else {
            showLssNotification("", $scope.Labels.invalidDate, 'warning');
            $scope.hideLoading = false;
        }
    }

    //Delete record
    $scope.Delete = function () {
        if (FileId === 0) {
            if (fileCount > 0) {
                showLssNotification("", "Please select a file to delete.", 'warning');
            }
            else {
                showLssNotification("", $scope.Labels.DeleteDocumentvalidate, 'warning');
            }
        }
        else if (SystemGenerated === 1) {
            showLssNotification("", $scope.Labels.DeleteSystemDocumentvalidate, 'warning');
        }
            else if (selectedFiles.length > 1) {
                showLssNotification("", "Delete multiple files not allowed. Please select a file to delete", 'warning');
            }
        else if (FileDocID !== 0) {
            bootbox.dialog({
                message: "Are you sure you want to delete the selected file.",
                title: "",
                className: "Upload",
                buttons: {
                    Yes: {
                        label: "Yes",
                        callback: function () {
                            deleteDoc();
                        }
                    },
                    NO: {
                        label: "No"
                    }
                }
            });
        }
    }

    function deleteDocFromLSS() {
        $scope.hideLoading = true;
        $.ajax({
            url: fileDeletefromLSSAPI,
            data: {
                envId: Env,
                fileId: FileDocID,
                versionNo: Version
            },
            dataType: "json",
            success: function (result) {
                $scope.$apply(function () {
                    $scope.hideLoading = false;
                    $scope.DocumentDetail = false;
                    $scope.SearchButton = false;
                });

                if (result.BusinessErrors[0].DESCRIPTION === "File version was deleted.  The Document Management entry remains as there are other versions.") {
                    showLssNotification("", $scope.Labels.DeleteFile, 'success');
                    $scope.DocumentDetail = false;
                    $scope.SearchButton = false;
                    var listView = $("#listView").data("kendoListView").dataSource;
                    listView.read();
                    var pager = $("#pager").data("kendoPager").dataSource;
                    pager.read();
                }
                else {
                    showLssNotification("", $scope.Labels.DeleteDocumentVersion, 'warning');
                    $scope.$apply(function () {
                        $scope.hideLoading = false;
                    });

                    listView = $("#listView").data("kendoListView").dataSource;
                    listView.read();
                    pager = $("#pager").data("kendoPager").dataSource;
                    pager.read();
                    var treelist = $("#treelist").data("kendoTreeList").dataSource;
                    treelist.read();
                }
            }
        });
    }

    function deleteDoc() {
        $scope.hideLoading = true;
        $.ajax({
            url: DeleteDocument,
            data: {
                envId: Env,
                fileId: FileDocID,
                versionNo: Version
            },
            dataType: "json",
            success: function (result) {
                selectedFiles = [];
                downloadInfo = [];
                $scope.$apply(function () {
                    $scope.hideLoading = false;
                    $scope.DocumentDetail = false;
                    $scope.SearchButton = false;
                });
                if (result.ErrMessages != undefined && result.ErrMessages.length > 0) {
                    if (result.ErrMessages[0].ErrorCode == "L113") {
                        bootbox.dialog({
                            message: "Document not found in RMX. \n Press Yes to delete from LSS.",
                            title: "Alert",
                            buttons: {
                                Yes: {
                                    label: "Yes",
                                    callback: function () {
                                        deleteDocFromLSS();
                                    }
                                },
                                No: {
                                    label: "No",
                                    callback: function () {
                                    }
                                }
                            }
                        });
                    }
                    else {
                        var errMessage = "Document / Document Diary could not be transferred."
                        for (var i = 0; i < result.ErrMessages.length; i++) {
                            errMessage = errMessage + "<br/>" + result.ErrMessages[i].ErrorDescription;
                        }
                        if (result.ErrMessages.length > 0)
                            bootbox.alert({ message: errMessage, className: "Upload" })
                    }
                }
                else if (result.BusinessErrors[0].DESCRIPTION === "File version was deleted.  The Document Management entry remains as there are other versions.") {
                    showLssNotification('', $scope.Labels.DeleteFile, 'success');
                    $scope.DocumentDetail = false;
                    $scope.SearchButton = false;
                    var listView = $("#listView").data("kendoListView").dataSource;
                    listView.read();
                    var pager = $("#pager").data("kendoPager").dataSource;
                    pager.read();
                }
                else {
                    bootbox.dialog({ message: $scope.Labels.DeleteDocumentVersion, title: "Warning", className: "Upload" })
                    $scope.$apply(function () {
                        $scope.hideLoading = false;
                    });
                    listView = $("#listView").data("kendoListView").dataSource;
                    listView.read();
                    pager = $("#pager").data("kendoPager").dataSource;
                    pager.read();
                    var treelist = $("#treelist").data("kendoTreeList").dataSource;
                    treelist.read();
                }
            }
        });
    }

    $(document).ready(function () {
        var pageLoad = true;
        //Kendo Tree Data
        var dataSource = new kendo.data.TreeListDataSource({
            transport: {
                read: {
                    url: getDocumentFolderList,
                    dataType: "json"
                },
                update: {
                    url: renameDocumentFolderName,
                    success: function (result) {
                        var treelist = $("#treelist").data("kendoTreeList").dataSource;
                        treelist.read();
                    },
                    dataType: "json"
                },
                create: {
                    url: createNewDocumentFolder,
                    success: function (result) {
                        var treelist = $("#treelist").data("kendoTreeList").dataSource;

                        treelist.read();
                    },
                    dataType: "json"
                },
                parameterMap: function (options, operation) {
                    if (operation === "read") {
                        return {
                            envId: Env,
                            matterId: MatterId
                        }
                    }

                    if (operation === "update" && options.models) {
                        return {
                            envId: Env,
                            docmanId: options.models[0].id,
                            name: options.models[0].DocMan_Name,
                            matterId: MatterId
                        }
                    }

                    if (operation === "create" && options.models) {
                        return {
                            envId: Env,
                            parentId: options.models[0].parentId,
                            name: options.models[0].DocMan_Name,
                            matterId: MatterId
                        }
                    }
                }
            },
            batch: true,
            schema: {
                model: {
                    id: "id",
                    parentId: "parentId",
                    fields: {
                        id: {},
                        parentId: { nullable: true }
                    }
                }
            }
        });

        //Kendo Tree
        $("#treelist").kendoTreeList({
            dataSource: dataSource,
            height: 400,
            change: onChange,
            dataBound: listdatabound,
            selectable: true,
            columns: [{ template: $("#template").html() }]
        });

        //Fired on selection of Folder
        function onChange(arg) {

            DocumentSearch = '';
            searchKeywords = '';
            searchDescription = '';
            searchAuthor = '';
            searchDocumentName = '';
            SortOrderField = '';
            SortOrderVal = '';

            $scope.DocumentListdetails = true;
            $scope.SearchButton = true;
            FileId = 0;
            $("#" + val).removeClass('Tree');
            val = this.dataItem(this.select()).id;
            DocumentName = this.dataItem(this.select()).DocMan_Name;
            SystemGenerated = this.dataItem(this.select()).System_Generated;
            LevelId = this.dataItem(this.select()).Level_ID;
            $scope.DocumentName = "";
            $scope.DocumentNameID = "";
            $scope.UploadedBy = "";
            $scope.UploadedDate = "";
            $scope.AuthoredBy = "";
            $(".k-upload-files").remove();
            if (SystemGenerated === 1) {
                $scope.Document = false;
            }

            $scope.$apply(function () {
                $scope.DocumentList = true;
                $scope.Document = false;
                $scope.DocumentDetail = false;
                $scope.SearchButton = false;

            });

            flag = 1;
            var listView = $("#listView").data("kendoListView").dataSource;
            listView.read();
            setTimeout(function () {
                fileCount = listView._data.length;
            }, 1000);

            var pager = $("#pager").data("kendoPager").dataSource;
            $("#pager").data("kendoPager").dataSource.page(1);
            pager.read();
            $('#listView tr').removeClass('k-state-selected');
            $("#" + val).addClass('Tree');
        }

        //Function is fired on load of listview and to make only parent nodes visible at page load time
        function listdatabound(kendoEvent) {
            var grid = kendoEvent.sender;
            grid._absoluteIndex = 28;
            gridRows = grid._contentTree.children.length;
            var treelist = $("#treelist").data("kendoTreeList");
            row = treelist.content.find("tr:visible").eq(0);
            treelist.expand(row);
            for (i = 0; i < gridRows - 1; i++) {
                kendoEvent.sender.tbody[0].childNodes[i].bgColor = "#eaf4f9";
                kendoEvent.sender.tbody[0].childNodes[i + 1].bgColor = "#eaf4f9";
            }
            if (pageLoad == true) {
                $("#treelist").data("kendoTreeList").select($("#treelist").data("kendoTreeList").content.find("tr:visible").eq(0));
                $('#' + treelist.dataSource._data[0].id).removeClass("Tree");
                pageLoad = false;
            }
        }
        
        //File Upload
        $("#files").kendoUpload({
            async: {
                saveUrl: upLoadDocDocument,
                removeUrl: "remove",
                autoUpload: false,
                withCredentials: false
            },
            multiple: true,
            localization: {
                dropFilesHere: "DropFileHere",
            },
            upload: onUpload,
            select: onSelect,
            progress: onProgress,
            success: onSuccess,
            cancel: onCancel,
            error: onError,
            complete: onComplete,
        });

        function onError(e) {
            $scope.$apply(function () {
                $scope.hideLoading = false;
            });

            if (upLoadError === 0) {
                setTimeout(function () {
                    showLssNotification("", message, 'warning');
                }, 500);
                upLoadError = 1;
            }

            $(".k-upload-files.k-reset").find("li").remove();
            $("span.k-delete").each(function () {
                $(this).closest("button").click();
            });
        }

        function onSelect(e) {
            var message = "";
            var isValid = true;
            if ((FileFilter.indexOf(e.files[0].extension.toLowerCase())) == -1) {
                message = message + "\u2022" + " " + e.files[0].name + " " + '- Invalid File Extension<br />'
                setTimeout(function () {
                    showLssNotification("", message, 'warning');
                }, 500);
                e.preventDefault();
                isValid = false;
            }
            else if ((e.files[0].size > FileMaxSize) == 1) {
                message = message + "\u2022" + " " + e.files[0].name + " file size exceeds the maximum limit. Maximum file size upload is " + FileMaxSize / (1024 * 1024) + ' MB.<br />'
                setTimeout(function () {
                    showLssNotification("", message, 'warning');
                }, 500);
                e.preventDefault();
                isValid = false;
            }
            if (isValid) {
                $scope.DocumentListdetails = true;
                e.sender.element.closest('.k-upload').find('.k-upload-status.k-upload-status-total').show();
                upLoadError = 0;
                count = 0;
                filecount = e.files.length;
                message = "There is an error uploading the below files:" + '<br />' + '<br />';
                setTimeout(function () {
                    $("span.k-icon.k-i-close.k-delete").click(function (e) {
                        filecount = filecount - 1;
                    });
                }, 2000);
            }
        }

        function onComplete(e) {
            e.sender.element.closest('.k-upload').find('.k-upload-status.k-upload-status-total').hide();
        }

        function onProgress(e) {
        }

        function onCancel(e) {
        }

        function onSuccess(e) {
            var message = '';
            console.log(count);
            $scope.$apply(function () {
                $scope.hideLoading = false;
            });

            if (e.response != "") {
                message = "<br/>" + e.response;
            }

            if (upLoad === 1 && upLoadError == 0 && count == filecount) {
                setTimeout(function () {
                    showLssNotification("", $scope.Labels.UploadDocument + message, 'warning');
                }, 500);
                if($scope.EnableFirmNotifyInDocumentManagement==true)
                {
                    $scope.GetMatterFirmStatus();
                }

            }
            upLoad = 0;
            $(".k-upload-files.k-reset").find("li").remove();
            $("span.k-delete").each(function () {
                $(this).closest("button").click();
            });

            RefreshUploadTreeGrid();
        }

        function RefreshUploadTreeGrid() {
            $("#treelist").data("kendoTreeList").dataSource.read();
            $("#pager").data("kendoPager").dataSource.read()
        }

        function onUpload(e) {
            count = count + 1;
            $scope.$apply(function () {
                $scope.hideLoading = true;
            });

            if (val !== '') {
                var xhr = e.XMLHttpRequest;
                if (xhr) {
                    xhr.withCredentials = false;
                    xhr.addEventListener("readystatechange", function (e) {
                        if (xhr.readyState == 1 /* OPENED */) {
                            CheckJWTExpirationAndIssueNewToken(); //LSS-7559
                            var userProfileData = localStorageService.get("userProfileData");
                            if (userProfileData !== undefined && userProfileData !== null) {
                                xhr.setRequestHeader('Authorization', "Bearer " + userProfileData.Token);
                                e.preventDefault();
                            }
                        }
                    });
                }
                
                Name = e.files[0].name;
                Name = Name.replace(/[^\w\s\.\-\+\,\'\(\)\$]/gi, '');
                Type = e.files[0].rawFile.type;
                if (Type === "" && e.files[0].extension === ".msg") { Type = "application/x-msg"; }
                if (Type === "") {
                    message = message + "\u2022" + " " + e.files[0].name + " " + '- Invalid File<br />'
                    $scope.$apply(function () {
                        $scope.hideLoading = false;
                    });

                    setTimeout(function () {
                        showLssNotification("", message, 'warning');
                    }, 500);

                    upLoad = 0;
                    $(".k-upload-files.k-reset").find("li").remove();
                    $("span.k-delete").each(function () {
                        $(this).closest("button").click();
                    });

                    RefreshUploadTreeGrid();
                }
                else {
                    upLoad = 1;
                    if (Type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
                        Type = 'application/msword';
                    }
                    Size = e.files[0].size;
                    DocmanName = Name.substring(0, (Name.indexOf(".")));
                    var len = e.files[0].extension.length;
                    Extension = (e.files[0].extension.toLowerCase()).substring(1, len);
                    e.sender.options.async.saveUrl = "" + upLoadDocDocument + "?" + commonLssService.IsmUrlEncode("envId=" + Env + "&docmanId=" + val + "&docName=" + DocmanName.replace("&#39;", "\'").replace(/#/g, "%23").replace("'", "\'") + "&fileName=" + Name.replace("&#39;", "\'").replace(/#/g, "%23").replace("'", "\'") + "&authorName='' &fileDesc='' &fileKeywords=''  &userId=" + UserId + "&contentType=" + Type + "&contentLength=" + Size + "&docTypeID=1&fileExt=" + Extension + "");
                }
            }
        }
        
        //ListDataSource
        ListdataSource = new kendo.data.DataSource({
            transport: {
                read: {
                    url: getDocumentList,
                    dataType: "json"
                },
                parameterMap: function (options, operation) {
                    DocumentName = DocumentSearch === '' ? DocumentName : DocumentSearch;
                    if (operation === "read") {
                        return {
                            envId: Env,
                            matterId: MatterId,
                            docmanName: DocumentName,
                            selectType: 2,
                            folderId: val,
                            docmanId: 0,
                            version: 0,
                            keywords: searchKeywords,
                            description: searchDescription,
                            author: searchAuthor,
                            documentName: searchDocumentName,
                            flag: flag,
                            SortOrderField: SortOrderField,
                            SortOrderVal: SortOrderVal
                        }
                    }
                }
            },
            batch: true,
            pageSize: 50,
            schema: {
                model: {
                    fields: {
                        FileName: {
                            editable: false, nullable: true
                        },
                    }
                }
            }
        });

        //Kendo List
        var listView = $("#listView").kendoListView({
            dataSource: ListdataSource,
            selectable: "multiple",
            change: onChangeList,
            template: kendo.template($("#Listtemplate").html()),
            dataBound: function () {
                $(".clickCheckBox").click(function () {
                    if (this.checked) {
                        var listDataItem = listView.dataItem($(this).closest("tr"));
                        if (!selectedFiles.includes(listDataItem.uid)) {
                            selectedFiles.push(listDataItem.uid);
                            downloadInfo.push({ FileDocID: listDataItem.DocManID, FileId: listDataItem.FilesId, Version: listDataItem.Version });
                        }
                        listView.select(listView.element.find('[data-uid="' + listDataItem.uid + '"]'));
                    }
                    else {
                        var listDataItem = listView.dataItem($(this).closest("tr"));
                        if (selectedFiles.includes(listDataItem.uid)) {
                            var idx = selectedFiles.indexOf(listDataItem.uid);
                            selectedFiles.splice(idx, 1);
                            downloadInfo.splice(idx, 1);
                        }
                        listView.element.find('[data-uid="' + listDataItem.uid + '"]').removeClass('k-state-selected');
                    }
                    if ($scope.ViewFromInvoice == false) {
                        if (selectedFiles.length === 1) {
                            $scope.$apply(function () {
                                $scope.DocumentDetail = true;
                                $scope.SearchButton = false;
                            });
                        }
                        else {
                            $scope.$apply(function () {
                                $scope.DocumentDetail = false;
                                $scope.SearchButton = false;
                            });
                        }
                    }
                });
            }
        }).data("kendoListView");

        $("#pager").kendoPager({
            dataSource: ListdataSource,
            input: true,
            pageSizes: [10, 25, 50, 100]
        });

        function onChangeList(e) {
            e.preventDefault();
            listView.element.find('[data-uid="' + this.dataItem(this.select()).uid + '"]').removeClass('k-state-selected');

            selectedFiles.forEach(function (item, index) {
                listView.element.find('[data-uid="' + item + '"]').addClass('k-state-selected');
            });

            $scope.DocumentName = this.dataItem(this.select()).DocumentName;
            $scope.DocumentNameID = this.dataItem(this.select()).DocManID;
            $scope.IsStaffingDocument = $scope.DocumentName.includes('Staffing');
            $scope.IsBudgetDocument = $scope.DocumentName.includes('Budget');
            $scope.UploadedBy = this.dataItem(this.select()).UploadedBy;
            $scope.UploadedDate = this.dataItem(this.select()).UploadedDate;
            $scope.SubmittedBy = this.dataItem(this.select()).SubmittedBy;
            $scope.SubmittedDate = this.dataItem(this.select()).SubmittedDate;
            $scope.AuthoredBy = this.dataItem(this.select()).AuthoredBy;
            $scope.AuthoredDate = this.dataItem(this.select()).AuthoredDate;
            $scope.Keywords = this.dataItem(this.select()).Keywords;
            $scope.Description = this.dataItem(this.select()).Description;
            DocType = this.dataItem(this.select()).DocType;
            FileDocID = this.dataItem(this.select()).DocManID;
            FileId = this.dataItem(this.select()).FilesId;
            Version = this.dataItem(this.select()).Version;
            flag = 1;

            $.ajax({
                url: isdocumentsystemgenerated,
                dataType: "json",
                data: {
                    envId: Env,
                    matterId: MatterId,
                    docmanId: FileDocID
                },
                success: function (result) {
                    if (result == 'N') {
                        SystemGenerated = 0;
                    } else {
                        SystemGenerated = 1;
                    }
                },
                error: function (result) {
                    alert(result);
                }
            });
            if ($scope.ViewFromInvoice == false) {
                if (selectedFiles.length === 1) {
                    $scope.$apply(function () {
                        $scope.DocumentDetail = true;
                        $scope.SearchButton = false;
                    });
                }
                else {
                    $scope.$apply(function () {
                        $scope.DocumentDetail = false;
                        $scope.SearchButton = true;
                    });
                }
            }
        }

        $("#AddFolder").click(function () {

            if (SystemGenerated === 1 && LevelId !== 0) {
                showLssNotification("", $scope.Labels.AddSystemFolder, 'warning');
            }
            else if (val === -2) {
                showLssNotification("", $scope.Labels.AddFolderValidate, 'warning');
            }
            else {
                bootbox.dialog({
                    title: $scope.Labels.AddFolderTitle,
                    message: '<div class="row">  ' +
                        '<div class="col-md-12"> ' +
                        '<form class="form-horizontal"> ' +
                        '<div class="form-group"> ' +
                        '<label class="col-md-2 control-label" for="name">Name</label> ' +
                        '<div class="col-md-10"> ' +
                        '<input id="name" name="name" type="text" placeholder="Folder Name" class="form-control input-md"> ' +
                        '</div> ' +
                        '</div> ' +
                        '</form> </div>  </div>',
                    buttons: {
                        success: {
                            label: $scope.Labels.ConfirmSaveDoc,

                            className: "btn-info",
                            callback: function () {
                                var name = $('#name').val();
                                if (name !== "" && (val !== "" && val !== undefined)) {
                                    $.ajax({
                                        url: createNewDocumentFolder,
                                        data: {
                                            envid: Env,
                                            parentId: val,
                                            name: name,
                                            matterId: MatterId
                                        },
                                        dataType: "json",
                                        success: function (result) {
                                            if (result.BusinessErrors[0].DESCRIPTION === "Folder Name already exists in this matter.  Please use a different name.") {
                                                showLssNotification("", $scope.Labels.AddFolderExist, 'warning');
                                            }
                                            else {
                                                showLssNotification("", $scope.Labels.AddFoldersuccess, 'warning');
                                                var treelist = $("#treelist").data("kendoTreeList").dataSource;
                                                treelist.read();
                                                $("#name").val("");
                                            }
                                        }
                                    });
                                }
                                else if (name === "") {
                                    showLssNotification("", "Please Enter Folder Name", 'warning');
                                }
                            }
                        },
                        Cancel: {
                            label: $scope.Labels.ConfirmCancelDoc,
                            className: "btn-info",
                            callback: function () {
                            }
                        }
                    }
                });
            }
        });

        $("#RenameFolder").click(function () {
            if (SystemGenerated === 1) {
                showLssNotification("", $scope.Labels.RenameSystemFolder, 'warning');
            }
            else if (val === -2) {
                showLssNotification("", $scope.Labels.RenameFolderValidate, 'warning');
            }
            else {
                bootbox.dialog({
                    title: $scope.Labels.RenameFolderTitle,
                    message: '<div class="row">  ' +
                        '<div class="col-md-12"> ' +
                        '<form class="form-horizontal"> ' +
                        '<div class="form-group"> ' +
                        '<label class="col-md-3 control-label" for="name">Name</label> ' +
                        '<div class="col-md-9"> ' +
                        '<input id="name" name="name" type="text" value= "' + DocumentName + '" placeholder="Folder Name" class="form-control input-md"> ' +
                        '</div> ' +
                        '</div> ' +
                        '</form> </div>  </div>',

                    buttons: {
                        success: {
                            label: $scope.Labels.ConfirmSaveDoc,
                            className: "btn-info",
                            callback: function () {
                                if (DocumentName !== $('#name').val()) {
                                    var name = $('#name').val();
                                    if (name !== "" && (val !== "" && val !== undefined)) {
                                        $.ajax({
                                            url: renameDocumentFolderName,
                                            data: {
                                                envid: Env,
                                                docmanId: val,
                                                name: name,
                                                matterId: MatterId
                                            },
                                            dataType: "json",
                                            success: function (result) {
                                                if (result.BusinessErrors[0].DESCRIPTION === "Folder Name already exists in this matter.  Please use a different name.") {
                                                    showLssNotification("", $scope.Labels.RenameFolderExist, 'warning');
                                                }
                                                else {
                                                    showLssNotification("", $scope.Labels.RenameFoldersuccess, 'success');
                                                    var treelist = $("#treelist").data("kendoTreeList").dataSource;
                                                    treelist.read();
                                                    $("#name").val("");
                                                }
                                            }
                                        });
                                    }
                                    else if (name === "") {
                                        showLssNotification("", "Please Enter Folder Name", 'warning');
                                    }
                                }
                                else {
                                    return false;
                                }
                            }
                        },
                        Cancel: {
                            label: $scope.Labels.ConfirmCancelDoc,
                            className: "btn-info",
                            callback: function () {
                            }
                        }
                    }
                });
            }
        });
    });

    $scope.CancelClick = function () {
        $(".vwpanel").find(".vwpanel-close").trigger("click");
    };

    $scope.EmailNotificationDetails = function () {
        $scope.EmailDetails = {};
        var listView = $("#listView").data('kendoListView');
        var dataItem = listView.dataItem(listView.select());

        if (typeof (dataItem) !== 'undefined') {
            $.ajax({
                url: getDocumentManagementEmailInfo,
                dataType: "json",
                data: {
                    envId: Env,
                    docManId: dataItem.DocManID,
                    docManFileDetailsId: dataItem.FilesId,
                    version: dataItem.Version
                },
                success: function (result) {
                    if (result.DocManId == 0 || result.DocManFileDetailsId == 0) {
                        showLssNotification('', $scope.Labels.lblEmailNotification, 'success');
                    } else {
                        $scope.EmailDetails = result;
                        bootbox.alert({
                            message: $("#EmailDetails").html(),
                            title: $scope.Labels.lblEmailNotification,
                        });

                        $('#fromMail').val($scope.EmailDetails.EmailFrom);
                        $('#toMail').val($scope.EmailDetails.EmailTo);
                        $('#cCMail').val($scope.EmailDetails.EmailCc);
                        $('#BcCMail').val($scope.EmailDetails.EmailBcc);
                        $('#subjectMail').val($scope.EmailDetails.EmailSubject);
                        $('#emailBody').text($scope.EmailDetails.EmailBody);
                        $('#lblEmailSentOnDtm').text($scope.Labels.lblEmailSentOnDtm + ': ' + $scope.EmailDetails.SentOnDate);
                    }
                },
                error: function (result) {
                    alert(result);
                }
            });
        }
        else {
            showLssNotification('', $scope.Labels.lblNoSelectedDoc, 'success');
        }
    };

    $scope.OnClosePopup = function () {
        localStorageService.remove("filesCopy");
        var listView = $("#listView").data("kendoListView").dataSource;
        listView.read();

        var pager = $("#pager").data("kendoPager").dataSource;
        pager.read();

        selFiles = "";
        selectedFiles = [];
        downloadInfo = [];

        $scope.$apply(function () {
            $scope.hideLoading = false;
            $scope.DocumentDetail = false;
            $scope.SearchButton = false;
        });
    }

    $scope.CopyDocToClonedMatterFn = function () {
        var selFiles = "";
        downloadInfo.forEach(function (item, index) {
            if (selFiles === "") selFiles = item.FileId;
            else selFiles += "~" + item.FileId;
        });

        if (selFiles === "") {
            showLssNotification("", "Select a document first to copy to cloned matter.", 'warning');
            return false;
        }

        localStorageService.add("filesCopy", selFiles);

        var _url = returnAppUrl(true) + "/Views/Matter/MatterInformation/SelectClones.html?POPUP=true";
        commonLssService.showInModalWindow($("#dialogClonedMatters"), $scope.dialogClonedMatters, "Select a cloned matter to copy documents", _url, $(window).width() - 255 + "px", $(window).height() - 200 + "px", null, $scope.OnClosePopup);
       
    };

    $scope.base64ArrayBuffer = function (arrayBuffer) {
        var base64 = ''
        var encodings = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
        var bytes = new Uint8Array(arrayBuffer)
        var byteLength = bytes.byteLength
        var byteRemainder = byteLength % 3
        var mainLength = byteLength - byteRemainder
        var a, b, c, d
        var chunk

        // Main loop deals with bytes in chunks of 3
        for (var i = 0; i < mainLength; i = i + 3) {
            // Combine the three bytes into a single integer
            chunk = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2]

            // Use bitmasks to extract 6-bit segments from the triplet
            a = (chunk & 16515072) >> 18 // 16515072 = (2^6 - 1) << 18
            b = (chunk & 258048) >> 12 // 258048   = (2^6 - 1) << 12
            c = (chunk & 4032) >> 6 // 4032     = (2^6 - 1) << 6
            d = chunk & 63               // 63       = 2^6 - 1
            // Convert the raw binary segments to the appropriate ASCII encoding
            base64 += encodings[a] + encodings[b] + encodings[c] + encodings[d]
        }

        // Deal with the remaining bytes and padding
        if (byteRemainder == 1) {
            chunk = bytes[mainLength]
            a = (chunk & 252) >> 2 // 252 = (2^6 - 1) << 2
            // Set the 4 least significant bits to zero
            b = (chunk & 3) << 4 // 3   = 2^2 - 1
            base64 += encodings[a] + encodings[b] + '=='
        } else if (byteRemainder == 2) {
            chunk = (bytes[mainLength] << 8) | bytes[mainLength + 1]
            a = (chunk & 64512) >> 10 // 64512 = (2^6 - 1) << 10
            b = (chunk & 1008) >> 4 // 1008  = (2^6 - 1) << 4
            // Set the 2 least significant bits to zero
            c = (chunk & 15) << 2 // 15    = 2^4 - 1
            base64 += encodings[a] + encodings[b] + encodings[c] + '='
        }

        return base64
    };

    $scope.GetMatterFirmStatus = function () {
        $.ajax({
            url: GetMatterFirmStatusAPI,
            data: {
                envId: Env,
                MatterId: MatterId
            },
            dataType: "json",
            async: true,
            autoBind: false,
            success: function (result) {
                if (result == 3) {
                    $scope.EnableFirmNotify();
                }
            }
        });
    }

    

    $scope.EnableFirmNotify = function () {
        if (localStorageService.get("userProfileData").CompanyTypeCode === "D" || localStorageService.get("userProfileData").UserGroupCode === "Claim Rep") {
            bootbox.dialog({
                message: "Are you sure you want send notification Mail to Lawfirm?",
                title: "Legal Solutions Suite",
                buttons: {
                    Yes: {
                        label: $scope.Labels.lblMatYesSave,
                        callback: function () {
                            $.ajax({
                                url: GetToEmailAddressforDocumentAPI,
                                data: {
                                    envId: Env,
                                    MatterId: MatterId
                                },
                                dataType: "json",
                                success: function (result) {
                                    $scope.contactemailaddress = '';
                                    for (var i = 0; i < result.length; i++) {
                                        $scope.contactemailaddress += result[i].contactemailaddress + ";";
                                    }
                                    var FirstName = localStorageService.get("userProfileData").FirstName;
                                    var LastName = localStorageService.get("userProfileData").LastName;
                                    $scope.Subject = FirstName + ' ' + LastName + ' ' + "has Uploaded the document";
                                    var fileName =  Name.replace(" &#39; ", "\'").replace(/#/g, "%23").replace("'", "\'");
                                    $scope.EmailBody = "The User" + ' ' + FirstName + ' ' + LastName+" has uploaded a document" + ' ' + fileName + ' ' + "in" + ' ' + DocumentName;

                                    sendmail($scope.Subject, $scope.EmailBody);
                                }
                            });
                        }
                    },
                    No: {
                        label: $scope.Labels.lblMatNoSave,
                        callback: function () {
                           
                        }
                    }
                }
            });
            
        }
    }

    function sendmail(sSubject, sbody) {
        $.ajax({
            url: senduploaddocumentmailtofirm,
            data: {
                iEnvId: localStorageService.get("userProfileData").EnvId,
                iEmpId: localStorageService.get("userProfileData").EmployeeId,
                sCompanyTypeCode: localStorageService.get("userProfileData").CompanyTypeCode,
                sUserEmail: $scope.contactemailaddress,
                sbody: $scope.EmailBody,
                sSubject: $scope.Subject,
            },
            dataType: "json",
            success: function (result) {

            }
        });
    }

}]);
