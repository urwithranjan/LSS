lssMvcApp.controllerProvider.register("NoticeLetterCtrl", ['$scope', '$sce', '$timeout', '$http', 'commonLssService', function ($scope, $sce, $timeout, $http, commonLssService) {
    updateTokens();
    commonLssService.setTitle("Notice Letter");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmNoticeLetter) != 'undefined')
            confirmLeavePage(event, $scope.frmNoticeLetter.$dirty, commonLssService.getTarget())
    });

    //$('#layoutHeader').hide(); //Hide the layout header.
    //$('#layoutFooter').hide(); //Hide the layout footer.

    //var url = window.location.hash;
    //var Querystring = url.substring(url.lastIndexOf('/') + 1);
    //var QueryStringArray = Querystring.split(",");
    var params = commonLssService.getPopupParameters();
    $scope.CommentType = params.CommentType;
    $scope.CompCode = "0";
    $scope.ReadonlyComments = false;
    $scope.ReadonlyNoComments = true;
    $scope.ShowaddNotesBtn = false;
    var phaseCode = localStorageService.get("invPhaseCode");
    var _empid = localStorageService.get("userProfileData").EmployeeId;
    //$scope.Labels = GetScreenLocalizationLabels("NoticeLetter");
    var systemParentCoOptions = commonLssService.getSystemParentCompanyOptions();
    if (systemParentCoOptions[0].AllowCustomComments == "N") {
        $scope.ShowaddNotesBtn = false;
    }
    else {
        $scope.ShowaddNotesBtn = true;
    }
    $scope.Labels = commonLssService.getCurrentLabels();
    if ($scope.CommentType === "FRC") {
        $scope.Labels.NoticeSubTitle = $scope.Labels.NoticeSubTitle_FRC;
        $scope.NoticeComments = '';
        localStorageService.add("NoticeLetterComment", $scope.NoticeComments);
    }
    else if ($scope.CommentType === "NL") {
        $scope.Labels.NoticeSubTitle = $scope.Labels.NoticeSubTitle_NL;
        $scope.NoticeComments = '';
        $scope.ReadonlyComments = false;
        if (phaseCode === "RES")
            $scope.ReadonlyComments = true;
    }
    else if ($scope.CommentType === "RN") {
        $scope.NoticeComments = '';
        localStorageService.add("NoticeLetterComment", $scope.NoticeComments);
    }
    else if ($scope.CommentType === "RC") {
        $scope.Labels.NoticeSubTitle = $scope.Labels.lblResponseComment;
        $scope.ReadonlyComments = true;
    }
    $scope.NoticeComments = localStorageService.get("NoticeLetterCommentFromNotes") == null ? '' : localStorageService.get("NoticeLetterCommentFromNotes");
    if (Object.keys(params).length > 1) {
        $scope.InvoiceId = params.InvoiceId;
        $scope.ListSeq = params.ListSeq;
        $scope.BlockSeq = params.BlockSeq;

        if (params.CompCode != null && params.CompCode != undefined)
            $scope.CompCode = params.CompCode;
        if ($scope.CommentType === "RC") {
            GetSavedNotificationLetterCommentResponse();
        }
        else {
            GetSavedNotificationLetterComment();
        }
    }
    $scope.NoticeDatasource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: GetNoticeLetterCommentsAPI,
                    data: {
                        envId: localStorageService.get("userProfileData").EnvId,
                        commentTypeCD: $scope.CommentType,
                        EmpId: _empid
                    },
                    dataType: "json",
                    cache: false,
                    success: function (result) {
                        var data;
                        var NLComments;
                        if (result != undefined && result.length > 0) {
                            data = $.grep(result, function (item, val) {
                                if ($scope.CompCode == item.ComplianceCode)
                                    return item;
                            });
                        }
                        if (data != undefined && data.length > 0) {
                            NLComments = $.each(data, function (index, item) {
                                item.CommentNew = item.Comment.replace(/'/g, "\\'");;
                            });
                        }
                        else {
                            NLComments = $.each(result, function (index, item) {
                                item.CommentNew = item.Comment.replace(/'/g, "\\'");;
                            });
                        }
                        if (NLComments != undefined && NLComments.length > 0)

                            options.success(NLComments);
                        else
                            options.success(result);

                    },
                    error: function (result) {

                    }
                });
            }
        },

    });

    $("#Noticelistview").kendoListView({
        dataSource: $scope.NoticeDatasource,
        template: kendo.template($("#noticetemplate").html())
    });

    $scope.AppendNoticeText = function (data) {
        $scope.NoticeComments = data;
        $scope.ReadonlyNoComments = false;
        $scope.$apply()
    }

    $scope.NoticeCommentsKeyPress = function (e) {
        if ($scope.NoticeComments.trim() !== "")
            $scope.ReadonlyNoComments = false;
        else
            $scope.ReadonlyNoComments = true;
    }

    $scope.SaveNoticecomment = function ($event) {

        if ($scope.CommentType === "NL" && Object.keys(params).length > 1) {
            var resultComment;
            if (IsUpdate == false) {
                $.ajax({
                    url: InsertNotificationLetterCommentAPI,
                    data: {
                        envId: localStorageService.get("userProfileData").EnvId,
                        InvoiceId: $scope.InvoiceId,
                        lineitemSeq: $scope.ListSeq,
                        BlockSeq: $scope.BlockSeq,
                        Comment: $scope.NoticeComments,
                        EmployeeId: localStorageService.get("userProfileData").EmployeeId
                    },
                    dataType: "json",
                    async: true,
                    success: function (result) {
                        //window.parent.$("#dialogNoticeLetter").data("kendoWindow").close();
                        $($event.currentTarget).closest("[data-role=window]").data("kendoWindow").close();
                    },
                    error: function (result) {
                        showLssMessage($scope.Labels.LegalSolutionsSuite, result.responseText);
                    }
                });
            }
            else {
                $.ajax({
                    url: UpdateNotificationLetterCommentAPI,
                    data: {
                        envId: localStorageService.get("userProfileData").EnvId,
                        InvoiceId: $scope.InvoiceId,
                        lineitemSeq: $scope.ListSeq,
                        BlockSeq: $scope.BlockSeq,
                        Comment: $scope.NoticeComments,
                        EmployeeId: localStorageService.get("userProfileData").EmployeeId
                    },
                    dataType: "json",
                    async: true,
                    success: function (result) {
                        //window.parent.$("#dialogNoticeLetter").data("kendoWindow").close();
                        $($event.currentTarget).closest("[data-role=window]").data("kendoWindow").close();
                    },
                    error: function (result) {
                        showLssMessage($scope.Labels.LegalSolutionsSuite, result.responseText);
                    }
                });

            }
        }
        else {
            localStorageService.add("NoticeLetterComment", $scope.NoticeComments);
            //window.parent.$("#dialogNotice").data("kendoWindow").close();
            $($event.currentTarget).closest("[data-role=window]").data("kendoWindow").close();
        }
    }
    $scope.CancelNoticecomment = function ($event) {
        if ($scope.CommentType === "NL" && Object.keys(params).length > 1) {
            //window.parent.$("#dialogNoticeLetter").data("kendoWindow").close();
            $($event.currentTarget).closest("[data-role=window]").data("kendoWindow").close();
        }
        else {
            //window.parent.$("#dialogNotice").data("kendoWindow").close();
            $($event.currentTarget).closest("[data-role=window]").data("kendoWindow").close();
        }

    }

    function GetSavedNotificationLetterComment() {
        $.ajax({
            url: GetNotificationLetterCommentAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                InvoiceId: $scope.InvoiceId,
                lineitemSeq: $scope.ListSeq,
                BlockSeq: $scope.BlockSeq
            },
            dataType: "json",
            async: false,
            success: function (result) {
                $scope.NoticeComments = result == "None" ? "" : result;
                NoticeCommentText = result == "None" ? "" : result + " ";

                if ($scope.NoticeComments === "") {
                    IsUpdate = false;
                    $scope.ReadonlyNoComments = true;
                }
                else {
                    IsUpdate = true;
                    $scope.ReadonlyNoComments = false;
                }
            },
            error: function (result) {
            }
        });
    }

    function GetSavedNotificationLetterCommentResponse() {
        $.ajax({
            url: GetResponseLetterCommentAPI,
            data: {
                EnvId: localStorageService.get("userProfileData").EnvId,
                InvoiceId: $scope.InvoiceId,
                ListSeqId: $scope.ListSeq,
                BlockSeqId: $scope.BlockSeq
            },
            dataType: "json",
            async: false,
            success: function (result) {
                $scope.NoticeComments = result == "None" ? "" : result;
            },
            error: function (result) {
            }
        });
    }

    $scope.addNotesBtn = function ($event) {
        var params = {
            "CommentType": $scope.CommentType, Comments: $scope.NoticeComments
        }
        commonLssService.setPopupParameters(params);
        var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/AddNewNoticeLetterComments.html?POPUP=true";
        commonLssService.showInModalWindow($("#dialogNewNoticeLetter"), $scope.dialogNewNoticeLetter, "Add Custom Comments in Support Data", _url, $(window).width() - 255 + "px", $(window).height() - 100 + "px", null, $scope.OnNLClose);

    }
}]);
var NoticeCommentText = "";
var IsUpdate;
function AppendComment(selectedcomment) {
    var textNComm = document.getElementById("txtNoticeComments").value;
    if (textNComm == "")
        NoticeCommentText = "";

    var scope = angular.element(document.getElementById("NoticeLetterDiv")).scope();
    NoticeCommentText += selectedcomment + " ";
    scope.AppendNoticeText(NoticeCommentText);
}
