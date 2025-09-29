lssMvcApp.controllerProvider.register("ApproachTrialReportCtrl", ['$scope', '$sce', '$timeout', '$http', 'commonLssService', function ($scope, $sce, $timeout, $http, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Approaching Trial Report");

    //var selectedTab = "Viewer";
    $scope.hideLoading = false;
    var latestDocId = 0;
    var tabSeqNo;
    var tabDetailId;
    var docVersionNo;
    var submittedStatus = "";
    var reviewedStatus;
    var inDocManInd = 'N';
    var tabTitle = "";
    $scope.isTRIALsaved = false;

    //$scope.Labels = GetScreenLocalizationLabels("ApproachTrialReport");
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.Messages = commonLssService.getCurrentLabels();

    if (localStorageService.get("userProfileData").CompanyTypeCode === 'L') {
        $("#btnRemindTrailBudget").hide();
    }

    $("#btnRemindTrailBudget").attr("disabled", true);
    $('#btnRemindTrailBudget').css('opacity', '.5');

    var lawfirmOfficeEmailId = "";
    $.ajax({
        url: getOfficeEmail,
        data: {
            envId: localStorageService.get("userProfileData").EnvId,
            officeId: localStorageService.get("userProfileData").OfficeId
        },
        dataType: "json",
        async: false,
        success: function (result) {
            if (result.length > 0) {
                lawfirmOfficeEmailId = result;
            }
            else {

            }
        }
    });

    var oMatOccDs = $.ajax({
        url: getmatterandOccuranceAPI,
        data: {
            envId: localStorageService.get("userProfileData").EnvId,
            matterId: localStorageService.get("_matterId"),
            matOccId: localStorageService.get("_matOccId")
        },
        dataType: "json",
        async: false,
        cache: false
    });

    var drOcc = oMatOccDs.responseJSON["Occ"][0];

    var oAuxClaimRepDetails = $.ajax({
        url: getEmployeesDetailsAPI,
        data: {
            envId: localStorageService.get("userProfileData").EnvId,
            claim_handler_id: (drOcc.claim_handler_id_sec == 'undefined' || drOcc.claim_handler_id_sec == '' || drOcc.claim_handler_id_sec == null) ? 0 : drOcc.claim_handler_id_sec
        },
        dataType: "json",
        async: false,
        cache: false
    });

    if (oAuxClaimRepDetails.responseJSON.Table.length > 0) {
        localStorageService.add("Aux_Claim_Rep_Email", oAuxClaimRepDetails.responseJSON.Table["0"].EMAIL_ADDRESS);
    }

    var selectedTab = $scope.Labels.TabName1;
    $scope.DocumentName = $scope.Labels.Title;
    $scope.Description = $scope.Labels.Title;
    $scope.Keywords = $scope.Labels.Title;
    $scope.Author = localStorageService.get("userProfileData").UserEmail;
    if ($scope.Author === "") {
        $scope.Author = lawfirmOfficeEmailId;
    }

    $("#btnSave").hide();
    $("#editortabstrip").hide();
    $("#btnSaveDocument").hide();
    $("#btnSaveNSubmitDocument").hide();
    $("#btnOpenDocument").hide();
    GetMatterReportInfo('AT', latestDocId);
    $scope.flagEditorsRefreshed = false;
    var latestDocInfo = GetReportLatestDocInfo('AT');

    if (latestDocInfo !== "") {
        var docDetail = latestDocInfo.split(',');
        latestDocId = parseInt(docDetail[0]);
        docVersionNo = parseInt(docDetail[1]);
        submittedStatus = docDetail[2];
        reviewedStatus = docDetail[3];
    }

    if (submittedStatus === "UC" || submittedStatus == "") {
        $("#status").text($scope.Labels.BeginPrepared);
    }
    else {
        $("#status").text($scope.Labels.Completed);
    }

    $scope.LoadTrialDocument = function () {
        latestDocInfo = GetReportLatestDocInfo('AT');
        if (latestDocInfo !== "") {
            var docDetail = latestDocInfo.split(',');
            latestDocId = parseInt(docDetail[0]);
            docVersionNo = parseInt(docDetail[1]);
            submittedStatus = docDetail[2];
            reviewedStatus = docDetail[3];

            docIndFromDocHistory()
        }

        $.ajax({
            url: getdocmandetails,
            data: {
                iEnvId: localStorageService.get("userProfileData").EnvId,
                docID: latestDocId
            },
            dataType: "json",
            async: true,
            success: function (result) {
                $scope.Filename = result.FileName;
                $("#authordate").val(kendo.toString(kendo.parseDate(result.AuthoredDate), 'MM/dd/yyyy'));
                if (inDocManInd === 'Y') {
                    $scope.OpenDocument();
                }
            }
        });
    }

    if (localStorageService.get("approachTrialRptView") !== null && latestDocInfo !== "") {
        $scope.LoadTrialDocument();
        var tabInfo = localStorageService.get("approachTrialRptView");
        if (localStorageService.get("userProfileData").CompanyTypeCode === 'D' && submittedStatus === "UC") {
            $("#btnRemindTrailBudget").attr("disabled", true);
            $('#btnRemindTrailBudget').css('opacity', '.5');
            $scope.mainviewinfo = "";
            $("#btnPrint").attr("disabled", true);
            $('#btnPrint').css('opacity', '.5');
            if (inDocManInd === 'Y') {
                $("#btnOpenDocument").show();
                $scope.mainviewinfo = $sce.trustAsHtml("<p align='center'> <b>This document has been uploaded to Document Management. </br> Please Click on the Open Document button to view </b></p>");
            }
            else
                $scope.mainviewinfo = $sce.trustAsHtml(tabInfo.MainView.Data.replace(/[^(\x20-\x7F)]*/g, ''));
        }
        else if (localStorageService.get("userProfileData").CompanyTypeCode === 'D' && submittedStatus === "RV") {
            if (localStorageService.get("MatterType") !== 'Ebilling' && localStorageService.get("BudgetingChecked") === "Y") {
                $("#btnRemindTrailBudget").attr("disabled", false);
                $('#btnRemindTrailBudget').css('opacity', '1');
            }

            $("#btnPrint").attr("disabled", false);
            $('#btnPrint').css('opacity', '1');
            if (inDocManInd === 'Y') {
                $("#btnOpenDocument").show();
                $scope.mainviewinfo = $sce.trustAsHtml("<p align='center'><b>This document has been uploaded to Document Management. </br> Please Click on the Open Document button to view </b> </p>");
            }
            else
                $scope.mainviewinfo = $sce.trustAsHtml(tabInfo.MainView.Data.replace(/[^(\x20-\x7F)]*/g, ''));
        }
        else {
            $scope.mainviewinfo = $sce.trustAsHtml(tabInfo.MainView.Data.replace(/[^(\x20-\x7F)]*/g, ''));
            $scope.tabs = [];
            var headerClass = '';
            for (var i = 0; i < tabInfo.EditorView.TabDetails.length; i++) {
                if (i == 0) {
                    headerClass = 'k-state-active'; // make the first tab auto selected
                    tabSeqNo = tabInfo.EditorView.TabDetails[i].SeqNo;
                    tabDetailId = tabInfo.EditorView.TabDetails[i].Content.DetailId;
                }
                if (tabInfo.EditorView.TabDetails[i].Content !== null) {
                    $scope.tabs.push({ 'id': tabInfo.EditorView.TabDetails[i].SeqNo, 'title': tabInfo.EditorView.TabDetails[i].Label, 'headerClass': headerClass, 'value': tabInfo.EditorView.TabDetails[i].Content.Data.replace(/[^(\x20-\x7F)]*/g, ''), 'detailId': tabInfo.EditorView.TabDetails[i].Content.DetailId, 'tabPosition': 'left' });
                }
                headerClass = '';
            }
        }
    }

    $timeout(function () {
        $scope.tabsDelayed = $scope.tabs;
    }, 200);

    if (localStorageService.get("userProfileData").CompanyTypeCode === 'D') {
        $("#btnNewVersion").attr("disabled", true);
        $('#btnNewVersion').css('opacity', '.5');
        $("#btnSubmit").attr("disabled", true);
        $('#btnSubmit').css('opacity', '.5');
        $timeout(function () {
            var tabstrip = $("#tabstrip").data("kendoTabStrip");
            var items = tabstrip.items();
            tabstrip.disable(items['1']);
            tabstrip.disable(items['2']);
        }, 200);
    }
    else {
        if (submittedStatus === "UC") {
            $("#btnNewVersion").attr("disabled", true);
            $('#btnNewVersion').css('opacity', '.5');
        }
        else {
            $("#btnNewVersion").attr("disabled", false);
            $('#btnNewVersion').css('opacity', '1');
            $("#btnSubmit").attr("disabled", true);
            $('#btnSubmit').css('opacity', '.5');
            $timeout(function () {
                var tabstrip = $("#tabstrip").data("kendoTabStrip");
                var items = tabstrip.items();
                tabstrip.disable(items['1']);
                tabstrip.disable(items['2']);
            }, 200);

        }
    }

    $("#authordate").kendoDatePicker({
        value: new Date()
    });

    $("#files").kendoUpload({
        multiple: false,
        async: {
            saveUrl: uploadFilesAPI,
            autoUpload: false,
            withCredentials: false
        },
        upload: onUpload,
        select: onSelect,
        success: onSuccess,
        cancel: onCancel,
        remove: onRemove,
        complete: onComplete
    });

    function onComplete(e) {
        e.sender.element.closest('.k-upload').find('.k-upload-status.k-upload-status-total').show();
        $('.k-upload-status-total').html(($('.k-upload-status-total').html()).replace('Done', ' '))
    }
    $("#tabstrip").kendoTooltip({
        filter: (".k-warning"),
        content: "File format not supported, Document not uploaded"
    });
    $("#tabstrip").kendoTooltip({
        filter: (".k-i-tick"),
        content: "File successfully uploaded"
    });

    function onRemove(e) {
        Uploadstatus = '';
        if ($("li.k-file").length !== 0) {

            e.preventDefault();
            bootbox.dialog({
                closeButton: false,
                message: "Multi file upload is not supported, Do you want to replace the existing file?",
                title: "Info",
                buttons: {
                    Yes: {
                        label: "OK"
                       , callback: function () {
                           $('.k-upload-status').html(($('.k-upload-status-total').html()))[0].innerHTML = "";
                           $('.k-upload-status').html(($('.k-upload-status-total').html()))[1].innerHTML = "";
                           var node = $(".k-upload-files.k-reset").find("li")[0];
                           node.parentNode.removeChild(node);
                           // $(".k-upload-files.k-reset").find("li")[0].remove();
                       }
                    }
                    ,
                    NO: {
                        label: "Cancel",
                        callback: function () {
                            //  $(".k-upload-files.k-reset").find("li")[1].remove();
                            var node = $(".k-upload-files.k-reset").find("li")[1];
                            node.parentNode.removeChild(node);
                            var fName = e.files[0].name;
                            fileName = fName.replace(/[^\w\s\.\-\+\,\'\(\)\$]/gi, '');
                            $("#Filename").val(fileName);
                        }
                    }
                }

            });
        }
    }


    function onSuccess(e) {
        Uploadstatus = 'Y';
        //if (e.response != "") {
        //    bootbox.alert({ message: e.response, title: "Data Exchange alert" })
        //}

        //bootbox.dialog({
        //    message: "File Uploaded Succesfully. Please click on Save Changes button to save the documents in System." + e.response,
        //    title: "",
        //    buttons: {
        //        Yes: {
        //            label: "OK"
        //        , callback: function () {
        //        }
        //        }
        //    }
        //});
        showLssNotification('', "File is Uploaded and Saved Succesfully in System." + e.response, 'success');
    }

    function onCancel(e) {
        showLssNotification('', "Document is canceled and not uploaded", 'warning');
        //bootbox.dialog({ message: "Document is canceled and not uploaded", title: "" })
        //$(".k-upload-files.k-reset").find("li").remove();
    }

    function onSelect(e) {
        var message = "";
        var isValid = true;
        if ((FileFilter.indexOf(e.files[0].extension.toLowerCase())) == -1) {
            message = message + "\u2022" + " " + e.files[0].name + " " + '- Invalid File Extension<br />'
            setTimeout(function () {
                //bootbox.alert({
                //    message: message, title: "Warning", className: "Upload"
                //});

                showLssNotification('', message, 'warning');
            }, 500);

            e.preventDefault();
            isValid = false;

        }
        else if ((e.files[0].size > FileMaxSize) == 1) {
            message = message + "\u2022" + " " + e.files[0].name + " file size exceeds the maximum limit. Maximum file size upload is " + FileMaxSize / (1024 * 1024) + ' MB.<br />'
            setTimeout(function () {
                //bootbox.alert({
                //    message: message, title: "Warning", className: "Upload"
                //});
                showLssNotification("", message, 'warning');
            }, 500);

            e.preventDefault();
            isValid = false;
        }
        if (isValid) {
            var fName = e.files[0].name;
            fileName = fName.replace(/[^\w\s\.\-\+\,\'\(\)\$]/gi, '');
            $("#Filename").val(fileName);
            e.sender.element.closest('.k-upload').find('.k-upload-status.k-upload-status-total').show();

            if ($("li.k-file").length == 0) {
                var clearButton = $(".k-clear-selected", this.wrapper);
                clearButton.outerHTML = "<button type='button' class='k-button k-clear-selected'>Clear</button>";
                var uploadButton = $(".k-upload-selected", this.wrapper);
                uploadButton.outerHTML = "<button type='button' class='k-button k-upload-selected'>Save Document</button>";
                this.wrapper.append(clearButton.outerHTML);
                this.wrapper.append(uploadButton.outerHTML);
            }
        }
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

        var iEnvId = localStorageService.get("userProfileData").EnvId;
        var UserId = localStorageService.get("userProfileData").EmployeeId;
        var matterId = localStorageService.get("_matterId");
        var documentName = $("#documentName").val();
        var author = $("#author").val();
        var description = $("#description").val();
        var authordat = $("#authordate").val();
        var keywords = $("#keywords").val();
        var latestDocInfo = GetReportLatestDocInfo('AT');
        if (latestDocInfo !== "") {
            var docDetail = latestDocInfo.split(',');
            latestDocId = parseInt(docDetail[0]);
        }
        Name = e.files[0].name;
        Name = Name.replace(/[^\w\s\.\-\+\,\'\(\)\$]/gi, '');
        Type = e.files[0].rawFile.type;
        Size = e.files[0].size;
        var len = e.files[0].extension.length;
        Extension = (e.files[0].extension.toLowerCase()).substring(1, len);
        e.sender.options.async.saveUrl = "" + upLoadDocument + "?envId=" + iEnvId + "&matterId=" + matterId + "&docId=" + latestDocId + "&docName=" + documentName.replace("'", "\'").replace(/#/g, "%23") + "&fileName=" + Name.replace("'", "\'").replace("&#39;", "\'").replace(/#/g, "%23") + "&authorName=" + author + "&fileDesc=" + description + "&fileKeywords=" + keywords + "&userId=" + UserId + "&contentType=" + Type + "&contentLength=" + Size + "&docTypeID=1&fileExt=" + Extension + "";
        fileName = Name;
    }

    $scope.OpenDocument = function () {
        $http({
            method: 'GET',
            cache: false,
            url: "" + openDocumentAPI + "?iEnvId=" + localStorageService.get("userProfileData").EnvId + "&docID=" + latestDocId + "&iMatId=" + localStorageService.get("_matterId") + "&sDocTypeCode=" + 'AT' + "",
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
            info[0].replace(/^^/g, ' ');
            var filename = info[0] || 'download.bin';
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
                        try {
                            console.log("Trying download link method with simulated click ...");
                            var blob = new Blob([data], { type: contentType });
                            var url = urlCreator.createObjectURL(blob);
                            link.setAttribute('href', url);
                            link.setAttribute("download", filename);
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
                        try {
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
                console.log("No methods worked for saving the arraybuffer, using last resort window.open");
                window.open(httpPath, '_blank', '');
            }

        }).error(function (data, status) {
            //bootbox.dialog({
            //    message: "No documents saved to open.",
            //    title: "",
            //    buttons: {
            //        Yes: {
            //            label: "OK"
            //        }
            //    }
            //});

            showLssNotification('', " No documents saved to open.", 'warning');
        }).error(function (data, status) {
            console.log("Request failed with status: " + status);
        });
    }

    $scope.editorConfigOptions = { navigatable: false };
    $scope.editorConfigOptions.activate = function (e) {
        if (!$scope.flagEditorsRefreshed) {
            $scope.flagEditorsRefreshed = true;
            $("[data-role='editor']").each(function () {
                $(this).getKendoEditor().refresh();
            });
        }
    };

    $scope.getselectedtab = function (tabname) {
        selectedTab = tabname;
    }

    $scope.configOptions = {
        navigatable: false,
        change: function (e) {
            $scope.tabsBodyData = [];
            var tabstrip = $("#tabstrip").data("kendoTabStrip");
            if (selectedTab === $scope.Labels.TabName2) {
                //selectedTab = "Header";
                var tabInfo = localStorageService.get("approachTrialRptView");
                if (tabInfo != null) {
                    for (var i = 0; i < tabInfo.EditorView.TabDetails.length; i++) {
                        var editorVal = i + 1;
                        var editor = $("#" + editorVal).data("kendoEditor");
                        if (editor != null) {
                            $scope.tabsBodyData[tabInfo.EditorView.TabDetails[i].SeqNo] = tabInfo.EditorView.TabDetails[i].Content.Data;

                            if (localStorageService.get("userProfileData").CompanyTypeCode === 'D') {
                                $("#" + editorVal).data("kendoEditor").body.disabled = true;
                                $("#btnNewVersion").attr("disabled", true);
                                $('#btnNewVersion').css('opacity', '.5');
                                $("#btnSubmit").attr("disabled", true);
                                $('#btnSubmit').css('opacity', '.5');
                            }
                        }
                    }

                    //$("#editortabstrip").data("kendoTabStrip").select(0);
                    $("#editortabstrip").kendoTabStrip($scope.editorConfigOptions).data("kendoTabStrip").select(0);
                    tabSeqNo = $scope.tabs[0].id;
                    tabDetailId = $scope.tabs[0].detailId;
                    $("#btnSubmit").hide();
                    $("#btnNewVersion").hide();
                    $("#btnPrint").hide();
                    $("#btnSave").show();
                    $("#btnSaveDocument").hide();
                    $("#btnSaveNSubmitDocument").hide();
                    $("#btnOpenDocument").hide();
                    // Law Firm -> Approaching Trial Report -> highlighted text coming in same lines when viewed in the viewer :-
                    if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }
                    $scope.editorConfigOptions.activate();
                }
            }
            else if (selectedTab === $scope.Labels.TabName1) {
                //selectedTab = "Viewer";
                var tabInfo = localStorageService.get("approachTrialRptView");
                if (tabInfo != null) {
                    $("#tabstrip").data("kendoTabStrip").contentElements[0].innerHTML = tabInfo.MainView.Data.replace(/[^(\x20-\x7F)]*/g, '');
                    $("#btnSubmit").show();
                    $("#btnNewVersion").show();
                    $("#btnPrint").show();
                    $("#btnSubmit").attr("disabled", false);
                    $('#btnSubmit').css('opacity', '1');
                    $("#btnNewVersion").attr("disabled", true);
                    $('#btnNewVersion').css('opacity', '.5');
                    $("#btnPrint").attr("disabled", false);
                    $('#btnPrint').css('opacity', '1');
                    $("#btnSave").hide();
                    $("#btnSaveDocument").hide();
                    $("#btnSaveNSubmitDocument").hide();
                    $("#btnOpenDocument").hide();
                    if (localStorageService.get("userProfileData").CompanyTypeCode === 'D') {
                        $("#btnNewVersion").hide();
                    }
                }
            }
            else if (selectedTab === $scope.Labels.TabName3) {
                $("#btnSaveDocument").show();
                $("#btnSaveNSubmitDocument").show();
                $("#btnOpenDocument").show();
                $("#btnSave").hide();
                $("#btnSubmit").hide();
                $("#btnNewVersion").hide();
                $("#btnPrint").hide();
            }
        }
    }

    $scope.onClickTab = function (tab) {
        $scope.SaveChanges();
        tabSeqNo = tab.id;
        tabDetailId = tab.detailId;
    }

    $scope.SaveChanges = function () {
        var editor = $("#" + tabSeqNo).data("kendoEditor");
        var editortext = editor.body.innerHTML;
        $scope.hideLoading = true;
        $.ajax({
            url: updateReportDocDetail,
            dataType: "json",
            type: "POST",
            contentType: "application/json",
            data: JSON.stringify({
                iEnvId: localStorageService.get("userProfileData").EnvId,
                iDetailId: tabDetailId,
                iEmpId: localStorageService.get("userProfileData").EmployeeId,
                sDetailData: editortext.replace(/[^(\x20-\x7F)]*/g, '')
            }),
            success: function () {
                GetMatterReportInfo('AT', latestDocId);
                $scope.hideLoading = false;
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }

            }
        });
    }

    $scope.NewVersion = function () {
        bootbox.dialog({
            message: $scope.Messages.Question,
            title: $scope.Messages.QuestionTitle,
            buttons: {
                Yes: {
                    label: $scope.Messages.ConfirmSuccess,
                    callback: function () {
                        var newDocId = GetReportNewDocversion(latestDocId, docVersionNo);
                        latestDocId = newDocId;
                        docVersionNo = docVersionNo + 1;
                        GetMatterReportInfo('AT', latestDocId);
                        var tabInfo = localStorageService.get("approachTrialRptView");
                        for (var i = 0; i < $scope.tabs.length; i++) {
                            $scope.tabs[i].detailId = tabInfo.EditorView.TabDetails[i].Content.DetailId;
                        }
                        var tabstrip = $("#tabstrip").data("kendoTabStrip");
                        var items = tabstrip.items();
                        tabstrip.enable(items['1']);
                        tabstrip.enable(items['2']);
                        tabstrip.select(1);
                        selectedTab = $scope.Labels.TabName2;
                        $("#btnNewVersion").attr("disabled", true);
                        $('#btnNewVersion').css('opacity', '.5');
                        $("#status").text('Being Prepared');
                    }
                },
                No: {
                    label: $scope.Messages.ConfirmCancel
                }
            }
        });
    }

    $scope.SubmitDoc = function () {
        bootbox.dialog({
            message: $scope.Messages.Confirm,
            title: $scope.Messages.ConfirmTitle,
            buttons: {
                Yes: {
                    label: $scope.Messages.ConfirmSuccess,
                    callback: function () {
                        var firmid = localStorageService.get("_firmId");
                        var strMsg1 = $scope.Labels.msgStr1;
                        var strMsg2 = $scope.Labels.msgStr2;
                        var strMsg3 = $scope.Labels.msgStr3;
                        var strMsg4 = $scope.Labels.msgStr4;
                        SubmitDocument(latestDocId, docVersionNo, 'AT', reviewedStatus, "", firmid, '0', localStorageService.get("MatterName"), localStorageService.get("ClaimNumber"),strMsg1, strMsg2, strMsg3, strMsg4);
                        var tabstrip = $("#tabstrip").data("kendoTabStrip");
                        var items = tabstrip.items();
                        tabstrip.disable(items['1']);
                        tabstrip.disable(items['2']);
                        $scope.getselectedtab($scope.Labels.TabName1);
                        $("#btnNewVersion").attr("disabled", false);
                        $('#btnNewVersion').css('opacity', '1');
                        $("#btnSubmit").attr("disabled", true);
                        $('#btnSubmit').css('opacity', '.5');
                        $("#status").text('Completed');
                        $scope.isTRIALsaved = false;
                    }
                },
                No: {
                    label: $scope.Messages.ConfirmCancel
                }
            }
        });
    }

    $scope.SaveNSubmit = function () {
        $scope.SubmitDoc('DOCTAB');
    }

    $scope.SaveDocument = function () {
        localStorageService.add('saveflag', 'Y');
        var documentName = $("#documentName").val();
        var author = $("#author").val();
        var description = $("#description").val();
        var datepicker = $("#authordate").data("kendoDatePicker");
        var value = datepicker.value();
        var authordate = kendo.toString(value, "MM/dd/yyyy");
        var keywords = $("#keywords").val();
        var latestDocInfo = GetReportLatestDocInfo('AT');
        if (latestDocInfo !== "") {
            var docDetail = latestDocInfo.split(',');
            latestDocId = parseInt(docDetail[0]);
            docVersionNo = parseInt(docDetail[1]);

        }
        var upload = $("#files").data("kendoUpload");
        var len = upload.wrapper.find(".k-file").length;

        if (len === 0) {
            showLssNotification('', "No documents selected to upload", 'warning');
            //bootbox.alert({ message: "No documents selected to upload", title: "Warning" });
            return;
        }
        if (Uploadstatus != 'Y') {
            showLssNotification('', "File is not uploaded yet, please upload the file before saving", 'warning');
            //bootbox.alert({ message: "File is not uploaded yet, please upload the file before saving", title: "Warning" });
            return;

        }
        var validator = $(".docuploadform").kendoValidator().data("kendoValidator");
        if (validator.validate()) {
            $.ajax({
                url: UpdateDocumentDetailsAPI,
                async: false,
                data: {
                    envId: localStorageService.get("userProfileData").EnvId,
                    docName: documentName,
                    versionNum: docVersionNo,
                    authorName: author,
                    authoredDt: authordate,
                    Description: description,
                    fileKeywords: keywords,
                    docid: latestDocId,
                    userId: localStorageService.get("userProfileData").EmployeeId
                },
                dataType: "json",
                success: function (e) {
                    var tabstrip = $("#tabstrip").data("kendoTabStrip");
                    if (e != "" && e != null) {
                        bootbox.alert({ message: e, title: "Data Exchange alert" })
                    }

                    var items = tabstrip.items();
                    if (tab != 'DOCTAB')
                        showLssNotification('', "The document has been saved successfully and placed a copy in document management", 'success');
                    else {
                        $scope.isTRIALsaved = true;
                        $scope.changeMainview = true;
                    }
                    //bootbox.alert({ message: "The document has been saved successfully and placed a copy in document management", title: "Confirmation" });
                    $("#Filename").val(fileName);
                    //if (tab == 'DOCTAB') {
                    //    $scope.SubmitDoc(tab);
                    //    //console.log('$scope.SubmitDoc();');
                    //}
                }
            });
        }
    }

    $scope.Print = function () {
        var tabInfo = localStorageService.get("approachTrialRptView");
        if (tabInfo != null) {
            PrintDocument(tabInfo.MainView.Data.replace(/[^(\x20-\x7F)]*/g, ''));
        }
    }

    function docIndFromDocHistory() {
        var matterId = localStorageService.get("_matterId");
        $.ajax({
            url: docIndicatorFromDocHistory,
            type: "POST",
            data: {
                iEnvId: localStorageService.get("userProfileData").EnvId,
                docID: latestDocId,
                iMatId: matterId,
                versionNum: docVersionNo,
                sDocTypeCode: 'AT'
            },
            dataType: "json",
            async: false,
            success: function (result) {
                inDocManInd = result;
            }

        });
    }

    $scope.downloadAprchTrialReport = function () {
        var $http = angular.element('html').injector().get('$http');

        var iEnvId = localStorageService.get("userProfileData").EnvId;
        var iMatId = localStorageService.get("_matterId");
        var iOccId = localStorageService.get("_matOccId");
        var iDocID = latestDocId;
        var iEmpId = localStorageService.get("userProfileData").EmployeeId;
        var sDocTypeCode = 'AT';
        $http({
            method: 'GET',
            cache: false,
            url: "" + DownloadApprochTrialReportAPI + "?iEnvId=" + iEnvId + "&iMatId=" + iMatId + "&iOccId=" + iOccId + "&iDocID=" + iDocID + "&iEmpId=" + iEmpId + "&sDocTypeCode=" + sDocTypeCode + "&fileName=" + "ApproachTrialReport",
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
            info[0].replace(/^^/g, ' ');
            var filename = info[0] || 'download.bin';
            var contentType = info[1] || octetStreamMime;

            try {
                console.log(filename);
                // Try using msSaveBlob if supported
                console.log("Trying saveBlob method ...");
                var blob = new Blob([data], {
                    type: contentType
                });
                if (navigator.msSaveOrOpenBlob)
                    navigator.msSaveOrOpenBlob(blob, filename);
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
                        try {
                            console.log("Trying download link method with simulated click ...");
                            var blob = new Blob([data], {
                                type: contentType
                            });
                            var url = urlCreator.createObjectURL(blob);
                            link.setAttribute('href', url);
                            link.setAttribute("download", filename);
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
                        try {
                            console.log("Trying download link method with window.location ...");
                            var blob = new Blob([data], {
                                type: octetStreamMime
                            });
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
                console.log("No methods worked for saving the arraybuffer, using last resort window.open");
                window.open(httpPath, '_blank', '');
            }
        }).error(function (data, status) {
            console.log("Request failed with status: " + status);
        });
    }

    $scope.NotifyFirm = function () {
        //todo: LSS-10346 rajnarayananv
        var _url = returnAppUrl(true) + "/Views/Matter/Matter/NotifyFirm.html?POPUP=true";
        var params = { "popupIndicator": "POPUP" }
        commonLssService.setPopupParameters(params);
        commonLssService.showInModalWindow($("#addNotesDialog"), $scope.addNotesDialog, "Notify Law Firm", _url, $(window).width() - 350 + "px", $(window).height() - 150 + "px", null, null);
    };

    $scope.AddNotes = function () {
        var _url = returnAppUrl(true) + "/Views/Matter/Matter/Notes.html?POPUP=true";
        var params = { "popupIndicator": "POPUP" }
        commonLssService.setPopupParameters(params);
        commonLssService.showInModalWindow($("#addNotesDialog"), $scope.addNotesDialog, $scope.Labels.lblCommonAdd, _url, $(window).width() - 300 + "px", $(window).height() - 120 + "px", null, null);
        $("#addNotesDialog").data("kendoWindow").bind("close", function (e) {
            localStorageService.add("cDirty", 'false');
            if (localStorageService.get("cDirty") == 'true') {
                e.preventDefault();
                bootbox.dialog({
                    message: "Are you sure you want to leave?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: CommonLabels.Yes,
                            callback: function () {
                                localStorageService.add("cDirty", 'false');
                                $("#dialog").data("kendoWindow").close();
                            }
                        },
                        No: {
                            label: CommonLabels.No,
                            callback: function () {
                                localStorageService.add("cDirty", 'true');
                            }
                        }
                    }
                });
            }

            //if ($("#addNotesDialog") !== undefined && $("#addNotesDialog").data("kendoWindow")) {
            //    var dialogInvoiceSort = $("#addNotesDialog").data("kendoWindow");
            //    dialogInvoiceSort.destroy();
            //    $("<div id='addNotesDialog'></div>").insertAfter("#apprTrialReportDiv");
            //}
        });
    };
    if (localStorageService.get("userProfileData").CompanyTypeCode === 'D') {
        $("#btnNewVersion").attr("disabled", true);
        $('#btnNewVersion').css('opacity', '.5');
        $("#btnSubmit").attr("disabled", true);
        $('#btnSubmit').css('opacity', '.5');
    }

    $scope.CancelClick = function () {
        $(".vwpanel").find(".vwpanel-close").trigger("click");

    }
}]);
